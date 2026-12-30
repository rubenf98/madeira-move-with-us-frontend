import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  TimePicker,
  Typography,
  Switch,
} from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchTransfers,
  updateTransfer,
} from "../redux/redux-modules/transfer/actions";

const { Title, Text } = Typography;
const { TextArea } = Input;

const formatPrice = (value) => `${Number(value || 0).toFixed(2)} €`;

const formatTime = (time) => {
  if (!time) return "-";
  return time.substring(0, 5);
};

const getPeriod = (startTime, endTime) => {
  if (startTime === "07:00:00" && endTime === "21:59:59") {
    return "Diurno";
  }

  if (startTime === "22:00:00" && endTime === "06:59:59") {
    return "Noturno";
  }

  return "Personalizado";
};

export default function DashboardTransfers() {
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const data = useSelector((state) => state.transfer.data);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchTransfers());
  }, [dispatch]);

  const transfers = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }, [data]);

  const getTransferType = (transfer) => {
    if (transfer.is_custom === true) return "custom";
    return transfer.type;
  };

  const getTransferTypeLabel = (transfer) => {
    const type = getTransferType(transfer);

    const labels = {
      airport: "Aeroporto",
      tour: "Passeio",
      custom: "Personalizado",
    };

    return labels[type] || type;
  };

  const getTransferTypeColor = (transfer) => {
    const type = getTransferType(transfer);

    const colors = {
      airport: "blue",
      tour: "purple",
      custom: "orange",
    };

    return colors[type] || "default";
  };

  const airportTransfers = transfers.filter(
    (transfer) => getTransferType(transfer) === "airport",
  );

  const tourTransfers = transfers.filter(
    (transfer) => getTransferType(transfer) === "tour",
  );

  const customTransfers = transfers.filter(
    (transfer) => getTransferType(transfer) === "custom",
  );

  const openEditModal = (transfer) => {
    setSelectedTransfer(transfer);

    form.setFieldsValue({
      name: transfer.name,
      description: transfer.description || "",
      type: transfer.type,
      is_active: transfer.is_active ?? true,
      base_price:
        transfer.base_price != null ? Number(transfer.base_price) : null,
      prices: transfer.is_custom
        ? []
        : (transfer.prices || []).map((price) => ({
            id: price.id,
            min_passengers: price.min_passengers,
            max_passengers: price.max_passengers,
            start_time: price.start_time
              ? dayjs(price.start_time, "HH:mm:ss")
              : null,
            end_time: price.end_time ? dayjs(price.end_time, "HH:mm:ss") : null,
            price: Number(price.price),
          })),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedTransfer(null);
    form.resetFields();
  };

  const handleUpdate = async (values) => {
    if (!selectedTransfer) return;

    const payload = {
      name: values.name,
      description: values.description,
      type: values.type,
      is_custom: selectedTransfer.is_custom,
      is_active: values.is_active,
      ...(selectedTransfer.is_custom
        ? {}
        : {
            base_price: values.base_price,
            prices: (values.prices || []).map((price) => ({
              ...(price.id ? { id: price.id } : {}),
              min_passengers: price.min_passengers,
              max_passengers: price.max_passengers,
              start_time: price.start_time.format("HH:mm:ss"),
              end_time: price.end_time.format("HH:mm:ss"),
              price: price.price,
            })),
          }),
    };

    try {
      setSaving(true);

      await dispatch(updateTransfer(selectedTransfer.id, payload));

      message.success("Transfer atualizado com sucesso.");

      closeModal();
      dispatch(fetchTransfers());
    } catch (error) {
      console.error("Error updating transfer:", error);
      message.error(
        error?.response?.data?.message ||
          "Não foi possível atualizar o transfer.",
      );
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "Transfer",
      key: "transfer",
      width: "700px",
      render: (_, record) => (
        <Space align="start" size={12}>
          {record.image && (
            <img
              src={record.image}
              alt={record.name}
              style={{
                width: 75,
                height: 60,
                objectFit: "cover",
                borderRadius: 6,
              }}
            />
          )}

          <Space orientation="vertical" size={2}>
            <Text strong>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              ID: {record.id}
            </Text>
            <Text
              type="secondary"
              style={{
                fontSize: 12,
                maxWidth: 500,
              }}
              ellipsis={{
                tooltip: record.description,
              }}
            >
              {record.description || "Sem descrição"}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Tipo",
      key: "type",
      render: (_, record) => (
        <Tag color={getTransferTypeColor(record)}>
          {getTransferTypeLabel(record)}
        </Tag>
      ),
    },
    {
      title: "Preço base",
      dataIndex: "base_price",
      key: "base_price",
      render: (price, record) =>
        record.is_custom ? <Tag>Sem preço definido</Tag> : formatPrice(price),
    },
    {
      title: "Regras de preço",
      dataIndex: "prices",
      key: "prices",
      render: (prices, record) =>
        record.is_custom ? (
          <Tag>Não aplicável</Tag>
        ) : (
          <Tag>{prices?.length || 0} regras</Tag>
        ),
    },
    {
      title: "Estado",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive) => (
        <Tag color={isActive ? "success" : "default"}>
          {isActive ? "Ativo" : "Inativo"}
        </Tag>
      ),
    },
    {
      title: "Ações",
      key: "actions",
      align: "right",
      render: (_, record) => (
        <Button icon={<EditOutlined />} onClick={() => openEditModal(record)}>
          Editar
        </Button>
      ),
    },
  ];

  const expandedRowRender = (record) => {
    const priceColumns = [
      {
        title: "Passageiros",
        key: "passengers",
        render: (_, price) => `${price.min_passengers}–${price.max_passengers}`,
      },
      {
        title: "Horário",
        key: "time",
        render: (_, price) =>
          `${formatTime(price.start_time)} – ${formatTime(price.end_time)}`,
      },
      {
        title: "Período",
        key: "period",
        render: (_, price) => {
          const period = getPeriod(price.start_time, price.end_time);

          return (
            <Tag color={period === "Diurno" ? "gold" : "blue"}>{period}</Tag>
          );
        },
      },
      {
        title: "Preço",
        dataIndex: "price",
        key: "price",
        render: (price) => formatPrice(price),
      },
    ];

    return (
      <Table
        columns={priceColumns}
        dataSource={record.prices || []}
        rowKey="id"
        pagination={false}
        size="small"
      />
    );
  };

  return (
    <>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <Title level={2}>Transfers</Title>
            <Text type="secondary">
              Gira os transfers, os horários e as regras de preços.
            </Text>
          </div>

          <Button type="primary" icon={<PlusOutlined />}>
            Adicionar transfer
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={6}>
            <Card>
              <Text type="secondary">Total de transfers</Text>
              <Title level={3}>{transfers.length}</Title>
            </Card>
          </Col>

          <Col xs={24} sm={6}>
            <Card>
              <Text type="secondary">Transfers de aeroporto</Text>
              <Title level={3}>{airportTransfers.length}</Title>
            </Card>
          </Col>

          <Col xs={24} sm={6}>
            <Card>
              <Text type="secondary">Transfers de passeio</Text>
              <Title level={3}>{tourTransfers.length}</Title>
            </Card>
          </Col>

          <Col xs={24} sm={6}>
            <Card>
              <Text type="secondary">Transfers personalizados</Text>
              <Title level={3}>{customTransfers.length}</Title>
            </Card>
          </Col>
        </Row>

        <Card>
          <Table
            columns={columns}
            dataSource={transfers}
            rowKey="id"
            expandable={{
              expandedRowRender,
            }}
            pagination={{
              pageSize: 10,
            }}
          />
        </Card>
      </Space>

      <Modal
        title={`Editar transfer${selectedTransfer ? ` — ${selectedTransfer.name}` : ""}`}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText="Guardar alterações"
        cancelText="Cancelar"
        width={850}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleUpdate}>
          <Row gutter={16}>
            <Col xs={24} md={16}>
              <Form.Item
                name="name"
                label="Nome"
                rules={[
                  {
                    required: true,
                    message: "Introduza o nome do transfer.",
                  },
                ]}
              >
                <Input placeholder="Nome do transfer" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="type"
                label="Tipo de transfer"
                rules={[
                  {
                    required: true,
                    message: "Selecione o tipo.",
                  },
                ]}
              >
                <Select
                  options={[
                    {
                      value: "airport",
                      label: "Aeroporto",
                    },
                    {
                      value: "tour",
                      label: "Passeio",
                    },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Descrição">
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item
            name="is_active"
            label="Estado do transfer"
            valuePropName="checked"
          >
            <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
          </Form.Item>

          {!selectedTransfer?.is_custom && (
            <>
              <Form.Item
                name="base_price"
                label="Preço base (€)"
                rules={[
                  {
                    required: true,
                    message: "Introduza o preço base.",
                  },
                ]}
              >
                <InputNumber
                  min={0}
                  precision={2}
                  style={{ width: "100%" }}
                  addonAfter="€"
                />
              </Form.Item>

              <Title level={5}>Regras de preços</Title>

              <Form.List name="prices">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field) => (
                      <Card
                        key={field.key}
                        size="small"
                        style={{ marginBottom: 12 }}
                        title={`Regra de preço ${field.name + 1}`}
                        extra={
                          <Button
                            danger
                            type="link"
                            onClick={() => remove(field.name)}
                          >
                            Remover
                          </Button>
                        }
                      >
                        <Form.Item name={[field.name, "id"]} hidden>
                          <Input />
                        </Form.Item>

                        <Row gutter={12}>
                          <Col xs={12} md={6}>
                            <Form.Item
                              name={[field.name, "min_passengers"]}
                              label="Mín. passageiros"
                              rules={[{ required: true }]}
                            >
                              <InputNumber min={1} style={{ width: "100%" }} />
                            </Form.Item>
                          </Col>

                          <Col xs={12} md={6}>
                            <Form.Item
                              name={[field.name, "max_passengers"]}
                              label="Máx. passageiros"
                              rules={[{ required: true }]}
                            >
                              <InputNumber min={1} style={{ width: "100%" }} />
                            </Form.Item>
                          </Col>

                          <Col xs={12} md={6}>
                            <Form.Item
                              name={[field.name, "start_time"]}
                              label="Hora inicial"
                              rules={[{ required: true }]}
                            >
                              <TimePicker
                                format="HH:mm"
                                style={{ width: "100%" }}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={12} md={6}>
                            <Form.Item
                              name={[field.name, "end_time"]}
                              label="Hora final"
                              rules={[{ required: true }]}
                            >
                              <TimePicker
                                format="HH:mm"
                                style={{ width: "100%" }}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={24} md={8}>
                            <Form.Item
                              name={[field.name, "price"]}
                              label="Preço (€)"
                              rules={[{ required: true }]}
                            >
                              <InputNumber
                                min={0}
                                precision={2}
                                style={{ width: "100%" }}
                                addonAfter="€"
                              />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Card>
                    ))}

                    <Button
                      type="dashed"
                      block
                      icon={<PlusOutlined />}
                      onClick={() =>
                        add({
                          min_passengers: 1,
                          max_passengers: 4,
                          start_time: dayjs("07:00", "HH:mm"),
                          end_time: dayjs("21:59", "HH:mm"),
                          price: 0,
                        })
                      }
                    >
                      Adicionar regra de preço
                    </Button>
                  </>
                )}
              </Form.List>
            </>
          )}
        </Form>
      </Modal>
    </>
  );
}
