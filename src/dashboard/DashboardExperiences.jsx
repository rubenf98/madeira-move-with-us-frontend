import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Image,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  TimePicker,
  Typography,
} from "antd";
import {
  EditOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  DollarOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";

import {
  fetchExperiences,
  updateExperience,
} from "../redux/redux-modules/experience/actions";

const { Title, Text } = Typography;
const { TextArea } = Input;

const formatPrice = (price) => {
  if (price == null) return "—";

  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(Number(price));
};

const getExperienceType = (experience) => {
  if (experience.is_custom === true) return "custom";
  return experience.type;
};

const getTypeLabel = (type) => {
  switch (type) {
    case "experience":
      return "Nascer / pôr do sol";
    case "levada":
      return "Levada";
    case "custom":
      return "Personalizada";
    default:
      return type || "—";
  }
};

const getTypeColor = (type) => {
  switch (type) {
    case "experience":
      return "gold";
    case "levada":
      return "green";
    case "custom":
      return "purple";
    default:
      return "default";
  }
};

const DashboardExperiences = () => {
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const data = useSelector((state) => state.experience?.data);

  const [editingExperience, setEditingExperience] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchExperiences());
  }, [dispatch]);

  // Supports both a normal array and Laravel's paginated response.
  const experiences = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.data)) return data.data.data;
    return [];
  }, [data]);

  const regularExperiences = experiences.filter(
    (experience) => experience.is_custom !== true,
  );

  const customExperiences = experiences.filter(
    (experience) => experience.is_custom === true,
  );

  const openEditModal = (experience) => {
    setEditingExperience(experience);

    form.setFieldsValue({
      name: experience.name,
      description: experience.description,
      type: experience.type,
      is_active: experience.is_active ?? true,
      start_time: experience.start_time
        ? dayjs(experience.start_time, "HH:mm:ss")
        : null,
      base_price:
        experience.base_price != null ? Number(experience.base_price) : null,
      prices: (experience.prices || []).map((price) => ({
        id: price.id,
        min_passengers: price.min_passengers,
        max_passengers: price.max_passengers,
        price: Number(price.price),
      })),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingExperience(null);
    form.resetFields();
  };

  const handleUpdate = async (values) => {
    if (!editingExperience) return;

    const isCustom = editingExperience.is_custom === true;

    const payload = {
      name: values.name,
      description: values.description,
      type: values.type,
      is_active: values.is_active,
      is_custom: editingExperience.is_custom,
      start_time: values.start_time
        ? values.start_time.format("HH:mm:ss")
        : null,
      base_price: isCustom ? null : values.base_price,
      prices: isCustom
        ? []
        : (values.prices || []).map((price) => ({
            ...(price.id ? { id: price.id } : {}),
            min_passengers: price.min_passengers,
            max_passengers: price.max_passengers,
            start_time: null,
            end_time: null,
            price: price.price,
          })),
    };

    try {
      setSaving(true);

      await dispatch(updateExperience(editingExperience.id, payload));

      message.success("Experiência atualizada com sucesso.");
      closeModal();
      dispatch(fetchExperiences());
    } catch (error) {
      console.error("Error updating experience:", error);
      message.error("Não foi possível atualizar a experiência.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "Imagem",
      key: "image",
      width: 110,
      render: (_, record) => {
        const imageUrl = record.image || record.big_image;

        return imageUrl ? (
          <Image
            src={imageUrl}
            alt={record.name}
            width={75}
            height={55}
            style={{ objectFit: "cover", borderRadius: 6 }}
            preview={{
              src: record.big_image || record.image,
            }}
          />
        ) : (
          <Text type="secondary">Sem imagem</Text>
        );
      },
    },
    {
      title: "Nome",
      dataIndex: "name",
      key: "name",
      render: (name, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{name}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            ID: {record.id}
          </Text>
        </Space>
      ),
    },
    {
      title: "Tipo",
      key: "type",
      render: (_, record) => {
        const type = getExperienceType(record);

        return <Tag color={getTypeColor(type)}>{getTypeLabel(type)}</Tag>;
      },
    },
    {
      title: "Horário",
      dataIndex: "start_time",
      key: "start_time",
      render: (time) =>
        time ? (
          <Space>
            <ClockCircleOutlined />
            {time.substring(0, 5)}
          </Space>
        ) : (
          <Tag>Flexível</Tag>
        ),
    },
    {
      title: "Preço base",
      dataIndex: "base_price",
      key: "base_price",
      render: (price) => formatPrice(price),
    },
    {
      title: "Tarifários",
      key: "prices",
      render: (_, record) =>
        record.is_custom ? (
          <Tag color="purple">Sob consulta</Tag>
        ) : (
          `${record.prices?.length || 0} escalões`
        ),
    },
    {
      title: "Estado",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive) => (
        <Tag color={isActive === false ? "red" : "success"}>
          {isActive === false ? "Inativa" : "Ativa"}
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

  const expandedRowRender = (record) => (
    <div style={{ padding: "12px 8px" }}>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={10}>
          <Space direction="vertical" style={{ width: "100%" }} size={12}>
            <Text strong>Descrição</Text>
            <Text>{record.description || "Sem descrição."}</Text>

            {record.big_image && (
              <>
                <Text strong>Imagem principal</Text>
                <Image
                  src={record.big_image}
                  alt={`${record.name} - imagem principal`}
                  style={{
                    maxWidth: "100%",
                    maxHeight: 220,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
              </>
            )}

            {record.map_image && (
              <>
                <Text strong>Imagem do percurso</Text>
                <Image
                  src={record.map_image}
                  alt={`${record.name} - mapa`}
                  style={{
                    maxWidth: "100%",
                    maxHeight: 220,
                    objectFit: "contain",
                    borderRadius: 8,
                  }}
                />
              </>
            )}
          </Space>
        </Col>

        <Col xs={24} lg={14}>
          {record.is_custom ? (
            <Tag color="purple">
              Experiência personalizada — sem preços predefinidos.
            </Tag>
          ) : (
            <>
              <Text strong>Preços por número de participantes</Text>
              <Table
                size="small"
                pagination={false}
                rowKey={(price) =>
                  price.id || `${price.min_passengers}-${price.max_passengers}`
                }
                style={{ marginTop: 12 }}
                dataSource={record.prices || []}
                columns={[
                  {
                    title: "Mínimo de participantes",
                    dataIndex: "min_passengers",
                    key: "min_passengers",
                  },
                  {
                    title: "Máximo de participantes",
                    dataIndex: "max_passengers",
                    key: "max_passengers",
                  },
                  {
                    title: "Preço",
                    dataIndex: "price",
                    key: "price",
                    render: (price) => formatPrice(price),
                  },
                ]}
              />
            </>
          )}
        </Col>
      </Row>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Experiências</Title>
        <Text type="secondary">
          Gere as experiências disponíveis, horários, preços e percursos
          personalizados.
        </Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Space>
              <EnvironmentOutlined style={{ fontSize: 24 }} />
              <div>
                <Text type="secondary">Total de experiências</Text>
                <Title level={3} style={{ margin: 0 }}>
                  {experiences.length}
                </Title>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Space>
              <ClockCircleOutlined style={{ fontSize: 24 }} />
              <div>
                <Text type="secondary">Experiências regulares</Text>
                <Title level={3} style={{ margin: 0 }}>
                  {regularExperiences.length}
                </Title>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card>
            <Space>
              <DollarOutlined style={{ fontSize: 24 }} />
              <div>
                <Text type="secondary">Percursos personalizados</Text>
                <Title level={3} style={{ margin: 0 }}>
                  {customExperiences.length}
                </Title>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card
        title="Experiências disponíveis"
        extra={<Text type="secondary">{experiences.length} registos</Text>}
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={experiences}
          expandable={{
            expandedRowRender,
          }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
          }}
          scroll={{ x: 900 }}
        />
      </Card>

      <Modal
        title={`Editar experiência${editingExperience ? `: ${editingExperience.name}` : ""}`}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText="Guardar"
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
                    message: "Introduza o nome da experiência.",
                  },
                ]}
              >
                <Input placeholder="Ex.: PR6 - 25 Fontes" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="type"
                label="Tipo"
                rules={[
                  {
                    required: true,
                    message: "Selecione o tipo.",
                  },
                ]}
              >
                <Select
                  options={[
                    { value: "experience", label: "Nascer / pôr do sol" },
                    { value: "levada", label: "Levada" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Descrição"
            rules={[
              {
                required: true,
                message: "Introduza uma descrição.",
              },
            ]}
          >
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item
            name="is_active"
            label="Experiência ativa"
            valuePropName="checked"
          >
            <Switch checkedChildren="Ativa" unCheckedChildren="Inativa" />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="start_time"
                label="Hora de início"
                tooltip="Deixe vazio para experiências com horário flexível."
              >
                <TimePicker
                  format="HH:mm"
                  style={{ width: "100%" }}
                  placeholder="Horário flexível"
                />
              </Form.Item>
            </Col>

            {!editingExperience?.is_custom && (
              <Col xs={24} md={12}>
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
              </Col>
            )}
          </Row>

          {!editingExperience?.is_custom && (
            <>
              <Title level={5}>Preços por número de participantes</Title>

              <Form.List name="prices">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field) => (
                      <Row gutter={12} key={field.key} align="middle">
                        <Col xs={24} sm={6}>
                          <Form.Item
                            {...field}
                            name={[field.name, "min_passengers"]}
                            label="Mínimo"
                            rules={[
                              {
                                required: true,
                                message: "Obrigatório",
                              },
                            ]}
                          >
                            <InputNumber min={1} style={{ width: "100%" }} />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={6}>
                          <Form.Item
                            {...field}
                            name={[field.name, "max_passengers"]}
                            label="Máximo"
                            rules={[
                              {
                                required: true,
                                message: "Obrigatório",
                              },
                            ]}
                          >
                            <InputNumber min={1} style={{ width: "100%" }} />
                          </Form.Item>
                        </Col>

                        <Col xs={24} sm={8}>
                          <Form.Item
                            {...field}
                            name={[field.name, "price"]}
                            label="Preço (€)"
                            rules={[
                              {
                                required: true,
                                message: "Introduza o preço.",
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
                        </Col>

                        <Col xs={24} sm={4}>
                          <Button
                            danger
                            block
                            onClick={() => remove(field.name)}
                          >
                            Remover
                          </Button>
                        </Col>
                      </Row>
                    ))}

                    <Button
                      type="dashed"
                      block
                      onClick={() =>
                        add({
                          min_passengers: 1,
                          max_passengers: 4,
                          price: 0,
                        })
                      }
                    >
                      Adicionar escalão de preços
                    </Button>
                  </>
                )}
              </Form.List>
            </>
          )}

          {editingExperience?.is_custom && (
            <Tag color="purple">
              Esta é uma experiência personalizada. Não tem preço nem escalões
              predefinidos.
            </Tag>
          )}

          <div style={{ marginTop: 24 }}>
            <Text type="secondary">
              As imagens requerem algum processamento para ficarem optimizadas
              para web, como tal a edição ou adição de imagens é feita por
              pedido.
            </Text>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default DashboardExperiences;
