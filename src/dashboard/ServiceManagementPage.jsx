import React, { useState } from "react";
import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  Popconfirm,
  message,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import styled from "styled-components";

const { Title, Text } = Typography;
const { TextArea } = Input;

function ServiceManagementPage({
  title,
  description,
  singularName,
  initialData,
  fields,
  columns,
}) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [form] = Form.useForm();

  const filteredData = data.filter((item) =>
    Object.values(item).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );

  const openCreateModal = () => {
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({ active: true });
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSave = (values) => {
    if (editingItem) {
      setData((previous) =>
        previous.map((item) =>
          item.id === editingItem.id ? { ...item, ...values } : item,
        ),
      );

      message.success(`${singularName} atualizado com sucesso.`);
    } else {
      const newItem = {
        ...values,
        id: Math.max(0, ...data.map((item) => item.id)) + 1,
      };

      setData((previous) => [...previous, newItem]);
      message.success(`${singularName} adicionado com sucesso.`);
    }

    setModalOpen(false);
    form.resetFields();
  };

  const handleDelete = (id) => {
    setData((previous) => previous.filter((item) => item.id !== id));
    message.success(`${singularName} eliminado com sucesso.`);
  };

  const renderField = (field) => {
    switch (field.type) {
      case "textarea":
        return (
          <TextArea
            rows={4}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            showCount
          />
        );

      case "number":
        return (
          <InputNumber
            min={field.min ?? 0}
            max={field.max}
            precision={field.precision ?? 0}
            style={{ width: "100%" }}
            placeholder={field.placeholder}
          />
        );

      case "price":
        return (
          <InputNumber
            min={0}
            precision={2}
            addonAfter="€"
            style={{ width: "100%" }}
            placeholder={field.placeholder}
          />
        );

      case "select":
        return (
          <Select
            placeholder={field.placeholder || "Selecionar"}
            options={field.options}
          />
        );

      case "switch":
        return <Switch />;

      case "time":
        return <Input type="time" />;

      default:
        return (
          <Input placeholder={field.placeholder} maxLength={field.maxLength} />
        );
    }
  };

  const tableColumns = [
    ...columns.map((column) => ({
      title: column.title,
      dataIndex: column.key,
      key: column.key,
      render: (value, record) => {
        if (column.type === "status") {
          return (
            <Tag color={value ? "success" : "default"}>
              {value ? "Ativo" : "Inativo"}
            </Tag>
          );
        }

        if (column.type === "boolean") {
          return value ? <Tag color="blue">Sim</Tag> : <Tag>Não</Tag>;
        }

        if (column.type === "price") {
          return value == null
            ? "—"
            : Number(value).toLocaleString("pt-PT", {
                style: "currency",
                currency: "EUR",
              });
        }

        if (column.type === "custom") {
          return column.render(value, record);
        }

        return value ?? "—";
      },
    })),
    {
      title: "Estado",
      dataIndex: "active",
      key: "active",
      render: (active) => (
        <Tag color={active ? "success" : "default"}>
          {active ? "Ativo" : "Inativo"}
        </Tag>
      ),
    },
    {
      title: "Ações",
      key: "actions",
      align: "right",
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          />

          <Popconfirm
            title={`Eliminar ${singularName.toLowerCase()}?`}
            description="Esta ação não pode ser revertida."
            onConfirm={() => handleDelete(record.id)}
            okText="Eliminar"
            cancelText="Cancelar"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader>
        <div>
          <Title level={2}>{title}</Title>
          <Text type="secondary">{description}</Text>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          Adicionar {singularName.toLowerCase()}
        </Button>
      </PageHeader>

      <Card bordered={false}>
        <Toolbar>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder={`Pesquisar ${title.toLowerCase()}...`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ maxWidth: 350 }}
          />

          <Text type="secondary">{filteredData.length} registo(s)</Text>
        </Toolbar>

        <Table
          columns={tableColumns}
          dataSource={filteredData}
          rowKey="id"
          scroll={{ x: 900 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${total} registos`,
          }}
        />
      </Card>

      <Modal
        title={
          editingItem
            ? `Editar ${singularName.toLowerCase()}`
            : `Adicionar ${singularName.toLowerCase()}`
        }
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        okText="Guardar"
        cancelText="Cancelar"
        width={650}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          style={{ marginTop: 24 }}
        >
          {fields.map((field) => (
            <Form.Item
              key={field.name}
              label={field.label}
              name={field.name}
              rules={[
                {
                  required: field.required,
                  message: `Por favor, preencha ${field.label.toLowerCase()}.`,
                },
              ]}
              valuePropName={field.type === "switch" ? "checked" : "value"}
            >
              {renderField(field)}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </PageContainer>
  );
}

export default ServiceManagementPage;

const PageContainer = styled.div`
  width: 100%;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;

  h2 {
    margin-bottom: 4px !important;
  }

  @media (max-width: 600px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
`;
