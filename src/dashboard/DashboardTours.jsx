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
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from "antd";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";

import { fetchTours, updateTour } from "../redux/redux-modules/tour/actions";

const { Title, Text } = Typography;
const { TextArea } = Input;

const formatPrice = (value) =>
  value != null ? `${Number(value).toFixed(2)} €` : "—";

export default function DashboardTours() {
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const data = useSelector((state) => state.tour.data);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchTours());
  }, [dispatch]);

  const tours = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.data)) return data.data.data;
    return [];
  }, [data]);

  const regularTours = tours.filter((tour) => tour.is_custom !== true);

  const customTours = tours.filter((tour) => tour.is_custom === true);

  const openEditModal = (tour) => {
    setSelectedTour(tour);

    form.setFieldsValue({
      name: tour.name,
      description: tour.description || "",
      is_full_day: tour.is_full_day,
      is_active: tour.is_active ?? true,
      base_price: tour.base_price != null ? Number(tour.base_price) : null,

      itinerary: Array.isArray(tour.itinerary) ? tour.itinerary : [],

      prices: tour.is_custom
        ? []
        : (tour.prices || []).map((price) => ({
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
    setSelectedTour(null);
    form.resetFields();
  };

  const handleUpdate = async (values) => {
    if (!selectedTour) return;

    const payload = {
      name: values.name,
      description: values.description,
      is_custom: selectedTour.is_custom,
      is_full_day: values.is_full_day,
      is_active: values.is_active,

      itinerary: selectedTour.is_custom
        ? null
        : (values.itinerary || []).filter((stop) => stop?.trim() !== ""),

      ...(selectedTour.is_custom
        ? {}
        : {
            base_price: values.base_price,
            prices: (values.prices || []).map((price) => ({
              ...(price.id ? { id: price.id } : {}),
              min_passengers: price.min_passengers,
              max_passengers: price.max_passengers,
              price: price.price,
            })),
          }),
    };

    try {
      setSaving(true);

      await dispatch(updateTour(selectedTour.id, payload));

      message.success("Passeio atualizado com sucesso.");

      closeModal();
      dispatch(fetchTours());
    } catch (error) {
      console.error("Error updating tour:", error);

      message.error(
        error?.response?.data?.message ||
          "Não foi possível atualizar o passeio.",
      );
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "Passeio",
      key: "tour",
      width: "550px",
      render: (_, record) => (
        <Space align="start" size={12}>
          {record.image && (
            <img
              src={record.image}
              alt={record.name}
              style={{
                width: 85,
                height: 65,
                objectFit: "cover",
                borderRadius: 6,
              }}
            />
          )}

          <Space orientation="vertical" size={1}>
            <Text strong>{record.name}</Text>

            <Text type="secondary" style={{ fontSize: 12 }}>
              ID: {record.id}
            </Text>

            <Text
              type="secondary"
              style={{
                fontSize: 12,
                maxWidth: 400,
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
        <Tag color={record.is_custom ? "orange" : "blue"}>
          {record.is_custom ? "Personalizado" : "Regular"}
        </Tag>
      ),
    },
    {
      title: "Duração",
      dataIndex: "is_full_day",
      key: "is_full_day",
      render: (_, record) => (
        <Tag color={record.is_full_day ? "blue" : "green"}>
          {record.is_full_day ? "Dia inteiro" : "Meio dia"}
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
        <Tag color={isActive === false ? "default" : "success"}>
          {isActive === false ? "Inativo" : "Ativo"}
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
        title: "Preço",
        dataIndex: "price",
        key: "price",
        render: (price) => formatPrice(price),
      },
    ];

    return (
      <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
        {!record.is_custom && (
          <>
            <Text strong>Itinerário</Text>

            {record.itinerary?.length > 0 ? (
              <ol style={{ paddingLeft: 24 }}>
                {record.itinerary.map((stop, index) => (
                  <li key={index}>{stop}</li>
                ))}
              </ol>
            ) : (
              <Text type="secondary">Sem itinerário definido.</Text>
            )}

            <Text strong>Regras de preços</Text>

            <Table
              columns={priceColumns}
              dataSource={record.prices || []}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </>
        )}
        {record.big_image && (
          <img
            src={record.big_image}
            alt={`${record.name} - imagem principal`}
            style={{
              width: "100%",
              maxWidth: 400,
              maxHeight: 220,
              objectFit: "cover",
              borderRadius: 8,
              marginBottom: 16,
            }}
          />
        )}

        {record.is_custom && (
          <Text type="secondary">
            Este passeio personalizado não possui preços nem itinerário
            predefinidos.
          </Text>
        )}
      </Space>
    );
  };

  return (
    <>
      <Space orientation="vertical" size="large" style={{ width: "100%" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <Title level={2}>Passeios</Title>
            <Text type="secondary">
              Gere os passeios disponíveis e os pedidos de passeios
              personalizados.
            </Text>
          </div>

          <Button type="primary" icon={<PlusOutlined />}>
            Adicionar passeio
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card>
              <Text type="secondary">Total de passeios</Text>
              <Title level={3}>{tours.length}</Title>
            </Card>
          </Col>

          <Col xs={24} sm={8}>
            <Card>
              <Text type="secondary">Passeios regulares</Text>
              <Title level={3}>{regularTours.length}</Title>
            </Card>
          </Col>

          <Col xs={24} sm={8}>
            <Card>
              <Text type="secondary">Passeios personalizados</Text>
              <Title level={3}>{customTours.length}</Title>
            </Card>
          </Col>
        </Row>

        <Card>
          <Table
            columns={columns}
            dataSource={tours}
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
        title={`Editar passeio${selectedTour ? ` — ${selectedTour.name}` : ""}`}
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
          <Form.Item
            name="name"
            label="Nome do passeio"
            rules={[
              {
                required: true,
                message: "Introduza o nome do passeio.",
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="description" label="Descrição">
            <TextArea rows={4} />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="is_full_day"
                label="Passeio de dia inteiro"
                valuePropName="checked"
              >
                <Switch checkedChildren="Sim" unCheckedChildren="Não" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="is_active"
                label="Estado do passeio"
                valuePropName="checked"
              >
                <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
              </Form.Item>
            </Col>
          </Row>

          {!selectedTour?.is_custom && (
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

              <Title level={5}>Itinerário</Title>

              <Form.List name="itinerary">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field, index) => (
                      <Row key={field.key} gutter={12} align="middle">
                        <Col flex="auto">
                          <Form.Item
                            name={field.name}
                            label={`Paragem ${index + 1}`}
                            rules={[
                              {
                                required: true,
                                message: "Introduza uma paragem.",
                              },
                            ]}
                          >
                            <Input placeholder="Nome da paragem" />
                          </Form.Item>
                        </Col>

                        <Col>
                          <Button
                            danger
                            type="link"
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
                      icon={<PlusOutlined />}
                      onClick={() => add("")}
                    >
                      Adicionar paragem
                    </Button>
                  </>
                )}
              </Form.List>

              <Title level={5} style={{ marginTop: 24 }}>
                Regras de preços
              </Title>

              <Form.List name="prices">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map((field, index) => (
                      <Card
                        key={field.key}
                        size="small"
                        style={{ marginBottom: 12 }}
                        title={`Regra de preço ${index + 1}`}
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
                          <Col xs={12} md={8}>
                            <Form.Item
                              name={[field.name, "min_passengers"]}
                              label="Mín. passageiros"
                              rules={[{ required: true }]}
                            >
                              <InputNumber
                                min={1}
                                style={{
                                  width: "100%",
                                }}
                              />
                            </Form.Item>
                          </Col>

                          <Col xs={12} md={8}>
                            <Form.Item
                              name={[field.name, "max_passengers"]}
                              label="Máx. passageiros"
                              rules={[{ required: true }]}
                            >
                              <InputNumber
                                min={1}
                                style={{
                                  width: "100%",
                                }}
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
                                style={{
                                  width: "100%",
                                }}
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
