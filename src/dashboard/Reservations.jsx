import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  Row,
  Select,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  Calendar,
  Tooltip,
  Descriptions,
  Divider,
  Modal,
  Form,
  InputNumber,
  message,
  Popconfirm,
} from "antd";
import {
  CalendarOutlined,
  UnorderedListOutlined,
  SearchOutlined,
  EyeOutlined,
  FileTextOutlined,
  CloseCircleOutlined,
  UserOutlined,
  CarOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";

import {
  fetchReservations,
  quoteReservation,
  rejectReservation,
} from "../redux/redux-modules/reservation/actions";

const { Title, Text } = Typography;

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
`;

const CalendarEvent = styled.div`
  padding: 3px 6px;
  margin-top: 3px;
  border-radius: 4px;
  font-size: 11px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  background: ${(props) => props.$background};
  color: ${(props) => props.$color};
`;

const serviceColors = {
  transfer: { background: "#e6f4ff", color: "#1677ff" },
  tour: { background: "#f6ffed", color: "#389e0d" },
  experience: { background: "#fff7e6", color: "#d48806" },
  levada: { background: "#f6ffed", color: "#389e0d" },
};

const statusConfig = {
  confirmed: { label: "Confirmada", color: "success" },
  pending: { label: "Pendente", color: "warning" },
  cancelled: { label: "Cancelada", color: "error" },
  quoted: { label: "Orçamentada", color: "processing" },
  accepted: { label: "Aceite", color: "success" },
  rejected: { label: "Rejeitada", color: "error" },
};

const serviceLabels = {
  transfer: "Transfer",
  tour: "Passeio",
  experience: "Experiência",
  levada: "Levada",
};

const formatPrice = (price) => {
  if (price == null) return "—";

  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(Number(price));
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = dayjs(date);

  return parsed.isValid() ? parsed.format("DD/MM/YYYY") : "—";
};

const formatTime = (time) => {
  if (!time) return "—";

  return String(time).substring(0, 5);
};

const getReservationStatus = (reservation) => {
  return (
    reservation.status ||
    reservation.tour?.status ||
    reservation.experience?.status ||
    (reservation.confirmed_at ? "confirmed" : "pending")
  );
};

const isConfirmedReservation = (reservation) =>
  getReservationStatus(reservation) === "confirmed";

const renderStatus = (status) => {
  const config = statusConfig[status] || {
    label: status || "Pendente",
    color: "default",
  };

  return <Tag color={config.color}>{config.label}</Tag>;
};

const getServiceLabel = (reservation) => {
  const type = reservation.activity?.type;

  if (type === "levada") return "Levada";

  return serviceLabels[type] || type || "—";
};

const getPassengerRange = (passengers) => {
  const ranges = {
    4: "1-4",
    8: "5-8",
    9: "+8",
  };

  return ranges[passengers] || passengers || "—";
};

const getReservationDate = (reservation) => {
  return (
    reservation.date ||
    reservation.tour?.date ||
    reservation.experience?.date ||
    null
  );
};

const getTransferDirections = (reservation) => {
  if (!Array.isArray(reservation.transfer)) return [];

  return [...reservation.transfer].sort((a, b) => {
    const order = { outbound: 0, return: 1 };

    return (order[a.direction] ?? 2) - (order[b.direction] ?? 2);
  });
};

const isCustomReservation = (reservation) => {
  return (
    reservation.is_custom === true || reservation.activity?.is_custom === true
  );
};

const Reservations = () => {
  const dispatch = useDispatch();

  const data = useSelector((state) => state.reservation?.data);

  const [view, setView] = useState("table");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [quoteForm] = Form.useForm();
  const [quoteRequest, setQuoteRequest] = useState(null);
  const [quoting, setQuoting] = useState(false);

  const [rejecting, setRejecting] = useState(null);

  const rejectRequest = async (record) => {
    if (rejecting !== null || quoting) return;

    try {
      setRejecting(record.id);
      await dispatch(rejectReservation(record.id));
      message.success("Pedido rejeitado com sucesso.");
      dispatch(fetchReservations());
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Não foi possível rejeitar o pedido.",
      );
    } finally {
      setRejecting(null);
    }
  };

  const openQuote = (record) => {
    setQuoteRequest(record);
    quoteForm.setFieldsValue({
      total_price:
        record.total_price == null ? null : Number(record.total_price),
      notes: record.notes ?? "",
    });
  };

  const submitQuote = async (values) => {
    if (!quoteRequest || quoting) return;

    const payload = {
      total_price: values.total_price,
      notes: values.notes?.trim() || null,
    };
    try {
      setQuoting(true);
      await dispatch(quoteReservation(quoteRequest.id, payload));
      message.success("Orçamento guardado com sucesso.");
      setQuoteRequest(null);
      dispatch(fetchReservations());
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          "Não foi possível guardar o orçamento.",
      );
    } finally {
      setQuoting(false);
    }
  };

  useEffect(() => {
    dispatch(fetchReservations());
  }, [dispatch]);

  // Supports arrays, Laravel pagination and nested Axios responses.
  const reservations = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.data)) return data.data.data;

    return [];
  }, [data]);

  const customRequests = useMemo(
    () =>
      reservations.filter(
        (reservation) =>
          isCustomReservation(reservation) &&
          !isConfirmedReservation(reservation),
      ),
    [reservations],
  );

  const availabilityChecks = useMemo(
    () =>
      reservations.filter(
        (reservation) =>
          !isCustomReservation(reservation) &&
          Number(reservation.passengers) === 9 &&
          !isConfirmedReservation(reservation),
      ),
    [reservations],
  );

  const regularReservations = useMemo(
    () =>
      reservations.filter(
        (reservation) =>
          isConfirmedReservation(reservation) ||
          (!isCustomReservation(reservation) &&
            Number(reservation.passengers) !== 9),
      ),
    [reservations],
  );

  const matchesSearch = (reservation) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return (
      String(reservation.id).includes(term) ||
      (reservation.customer_name || "").toLowerCase().includes(term) ||
      (reservation.customer_email || "").toLowerCase().includes(term) ||
      (reservation.activity?.name || "").toLowerCase().includes(term)
    );
  };

  const filteredReservations = useMemo(() => {
    return regularReservations.filter((reservation) => {
      const searchMatch = matchesSearch(reservation);

      const typeMatch =
        typeFilter === "all" || reservation.activity?.type === typeFilter;

      const statusMatch =
        statusFilter === "all" ||
        getReservationStatus(reservation) === statusFilter;

      return searchMatch && typeMatch && statusMatch;
    });
  }, [regularReservations, search, typeFilter, statusFilter]);

  const filteredCustomRequests = useMemo(() => {
    return customRequests.filter((reservation) => {
      const searchMatch = matchesSearch(reservation);

      const typeMatch =
        typeFilter === "all" || reservation.activity?.type === typeFilter;

      return searchMatch && typeMatch;
    });
  }, [customRequests, search, typeFilter]);

  const filteredAvailabilityChecks = useMemo(() => {
    return availabilityChecks.filter((reservation) => {
      const searchMatch = matchesSearch(reservation);

      const typeMatch =
        typeFilter === "all" || reservation.activity?.type === typeFilter;

      return searchMatch && typeMatch;
    });
  }, [availabilityChecks, search, typeFilter]);

  const pendingReservations = regularReservations.filter(
    (reservation) => getReservationStatus(reservation) === "pending",
  );

  const pendingCustomRequests = customRequests.filter(
    (reservation) => getReservationStatus(reservation) === "pending",
  );
  const pendingAvailabilityChecks = availabilityChecks.filter(
    (reservation) => getReservationStatus(reservation) === "pending",
  );

  // Details displayed when expanding a reservation.
  const expandedRowRender = (record) => {
    const type = record.activity?.type;
    const transfers = getTransferDirections(record);

    return (
      <div style={{ padding: "12px 8px" }}>
        <Row gutter={[24, 16]}>
          <Col xs={24} lg={12}>
            <Title level={5}>Informação do cliente</Title>

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Nome">
                {record.customer_name}
              </Descriptions.Item>

              <Descriptions.Item label="Email">
                {record.customer_email || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Telefone">
                {record.customer_phone || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Passageiros">
                {getPassengerRange(record.passengers)}
              </Descriptions.Item>

              <Descriptions.Item label="Preço total">
                <Text strong>{formatPrice(record.total_price)}</Text>
              </Descriptions.Item>

              <Descriptions.Item label="Pagamento">
                {record.payment_status || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Data de criação">
                {formatDate(record.created_at)}
              </Descriptions.Item>
            </Descriptions>
          </Col>

          <Col xs={24} lg={12}>
            <Title level={5}>Informação do serviço</Title>

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Serviço">
                {record.activity?.name || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Tipo">
                {getServiceLabel(record)}
              </Descriptions.Item>

              <Descriptions.Item label="Data">
                {formatDate(getReservationDate(record))}
              </Descriptions.Item>

              <Descriptions.Item label="Hora">
                {formatTime(record.time)}
              </Descriptions.Item>

              <Descriptions.Item label="Estado">
                {renderStatus(getReservationStatus(record))}
              </Descriptions.Item>
            </Descriptions>
          </Col>
        </Row>

        <Divider />

        {type === "transfer" && (
          <>
            <Title level={5}>
              <CarOutlined /> Detalhes do transfer
            </Title>

            {transfers.length ? (
              <Row gutter={[16, 16]}>
                {transfers.map((transfer) => (
                  <Col xs={24} md={12} key={transfer.id}>
                    <Card
                      size="small"
                      title={
                        transfer.direction === "return"
                          ? "Viagem de regresso"
                          : "Viagem de ida"
                      }
                    >
                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="Data">
                          {formatDate(transfer.date)}
                        </Descriptions.Item>

                        <Descriptions.Item label="Hora">
                          {formatTime(transfer.date)}
                        </Descriptions.Item>

                        <Descriptions.Item label="Origem">
                          {transfer.pickup || "—"}
                        </Descriptions.Item>

                        <Descriptions.Item label="Destino">
                          {transfer.destination || "—"}
                        </Descriptions.Item>

                        <Descriptions.Item label="Número do voo">
                          {transfer.flight_number || "—"}
                        </Descriptions.Item>

                        <Descriptions.Item label="Cadeiras de criança">
                          {transfer.child_seats ?? 0}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : (
              <Text type="secondary">
                Não existem detalhes adicionais do transfer.
              </Text>
            )}
          </>
        )}

        {type === "tour" && record.tour && (
          <>
            <Title level={5}>Detalhes do passeio</Title>

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Local de recolha">
                {record.tour.pickup || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Cadeiras de criança">
                {record.tour.child_seats ?? 0}
              </Descriptions.Item>

              {record.tour.request_type && (
                <Descriptions.Item label="Tipo de pedido">
                  {record.tour.request_type}
                </Descriptions.Item>
              )}

              {record.tour.requested_places && (
                <Descriptions.Item label="Locais pretendidos">
                  {Array.isArray(record.tour.requested_places)
                    ? record.tour.requested_places.join(", ")
                    : record.tour.requested_places}
                </Descriptions.Item>
              )}

              {record.tour.interests && (
                <Descriptions.Item label="Interesses">
                  {record.tour.interests}
                </Descriptions.Item>
              )}

              {record.tour.status && (
                <Descriptions.Item label="Estado do pedido">
                  {renderStatus(record.tour.status)}
                </Descriptions.Item>
              )}
            </Descriptions>

            {record.tour.itinerary && (
              <>
                <Text strong>Itinerário</Text>

                {Array.isArray(record.tour.itinerary) ? (
                  <ol>
                    {record.tour.itinerary.map((place, index) => (
                      <li key={index}>{place}</li>
                    ))}
                  </ol>
                ) : (
                  <Text>{record.tour.itinerary}</Text>
                )}
              </>
            )}
          </>
        )}

        {type === "experience" && record.experience && (
          <>
            <Title level={5}>Detalhes da experiência</Title>

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Local de recolha">
                {record.experience.pickup || "—"}
              </Descriptions.Item>

              <Descriptions.Item label="Cadeiras de criança">
                {record.experience.child_seats ?? 0}
              </Descriptions.Item>

              <Descriptions.Item label="Sugestão">
                {record.experience.suggestion || "—"}
              </Descriptions.Item>

              {record.experience.status && (
                <Descriptions.Item label="Estado do pedido">
                  {renderStatus(record.experience.status)}
                </Descriptions.Item>
              )}
            </Descriptions>
          </>
        )}
      </div>
    );
  };

  const regularColumns = [
    {
      title: "Referência",
      dataIndex: "id",
      width: 100,
      render: (id) => <Text strong>#{id}</Text>,
    },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      render: (_, record) => (
        <div>
          <Text strong>{record.customer_name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.customer_email}
          </Text>
        </div>
      ),
    },
    {
      title: "Serviço",
      key: "service",
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text>{record.activity?.name || "—"}</Text>
          <Tag color="blue">{getServiceLabel(record)}</Tag>
          {isCustomReservation(record) && (
            <Tag color="purple">Personalizado</Tag>
          )}
          {Number(record.passengers) === 9 && (
            <Tag color="orange">Grupo +8</Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Data",
      key: "date",
      render: (_, record) => formatDate(getReservationDate(record)),
    },
    {
      title: "Hora",
      dataIndex: "time",
      render: (time) => formatTime(time),
    },
    {
      title: "Passageiros",
      dataIndex: "passengers",
      render: getPassengerRange,
    },
    {
      title: "Valor",
      dataIndex: "total_price",
      render: formatPrice,
    },
    {
      title: "Estado",
      key: "status",
      render: (_, record) => renderStatus(getReservationStatus(record)),
    },
    {
      title: "Ações",
      key: "actions",
      align: "right",
      render: () => (
        <Tooltip title="Expandir detalhes">
          <Button type="text" icon={<EyeOutlined />} />
        </Tooltip>
      ),
    },
  ];

  const quotationColumn = {
    title: "Orçamento",
    key: "quotation",
    render: (_, record) =>
      record.total_price != null ? (
        <Text strong>{formatPrice(record.total_price)}</Text>
      ) : (
        <Tag color="default">Sem orçamento</Tag>
      ),
  };

  const requestActionsColumn = {
    title: "Ações",
    key: "requestActions",
    render: (_, record) => {
      const disabled =
        !["pending", "quoted"].includes(getReservationStatus(record)) ||
        Boolean(record.confirmed_at) ||
        quoting ||
        rejecting !== null;

      return (
        <Space wrap>
          <Button
            type="primary"
            icon={<FileTextOutlined />}
            disabled={disabled}
            onClick={() => openQuote(record)}
          >
            {record.total_price == null ? "Orçamentar" : "Editar orçamento"}
          </Button>
          <Popconfirm
            title="Rejeitar pedido?"
            description="O pedido será marcado como rejeitado."
            onConfirm={() => rejectRequest(record)}
            okText="Rejeitar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true, loading: rejecting === record.id }}
            disabled={disabled}
          >
            <Button
              danger
              icon={<CloseCircleOutlined />}
              disabled={disabled}
              loading={rejecting === record.id}
            >
              Rejeitar
            </Button>
          </Popconfirm>
        </Space>
      );
    },
  };

  const customRequestColumns = [
    {
      title: "Referência",
      dataIndex: "id",
      width: 100,
      render: (id) => <Text strong>#{id}</Text>,
    },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      render: (_, record) => (
        <div>
          <Text strong>{record.customer_name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.customer_email}
          </Text>
        </div>
      ),
    },
    {
      title: "Pedido",
      key: "service",
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text>{record.activity?.name || "—"}</Text>
          <Tag color="purple">{getServiceLabel(record)} personalizado</Tag>
        </Space>
      ),
    },
    {
      title: "Data",
      key: "date",
      render: (_, record) => formatDate(getReservationDate(record)),
    },
    {
      title: "Passageiros",
      dataIndex: "passengers",
      render: getPassengerRange,
    },
    quotationColumn,
    {
      title: "Estado",
      key: "status",
      render: (_, record) => renderStatus(getReservationStatus(record)),
    },
    requestActionsColumn,
  ];

  const availabilityColumns = [
    {
      title: "Referência",
      dataIndex: "id",
      width: 100,
      render: (id) => <Text strong>#{id}</Text>,
    },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      render: (_, record) => (
        <div>
          <Text strong>{record.customer_name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.customer_email}
          </Text>
        </div>
      ),
    },
    {
      title: "Serviço",
      key: "service",
      render: (_, record) => (
        <Space direction="vertical" size={2}>
          <Text>{record.activity?.name || "—"}</Text>
          <Tag color="blue">{getServiceLabel(record)}</Tag>
        </Space>
      ),
    },
    {
      title: "Data",
      key: "date",
      render: (_, record) => formatDate(getReservationDate(record)),
    },
    {
      title: "Hora",
      dataIndex: "time",
      render: formatTime,
    },
    {
      title: "Passageiros",
      dataIndex: "passengers",
      render: (passengers) => (
        <Tag color="purple">{getPassengerRange(passengers)}</Tag>
      ),
    },
    quotationColumn,
    {
      title: "Estado",
      key: "status",
      render: (_, record) => renderStatus(getReservationStatus(record)),
    },
    requestActionsColumn,
  ];

  // Calendar events: transfers with return journeys get two events.
  const calendarEvents = useMemo(() => {
    return regularReservations.flatMap((reservation) => {
      const type = reservation.activity?.type;

      if (type === "transfer") {
        const transfers = getTransferDirections(reservation);

        if (transfers.length) {
          return transfers.map((transfer) => ({
            id: `${reservation.id}-${transfer.direction}`,
            reservation,
            date: transfer.date,
            time: transfer.date
              ? dayjs(transfer.date).format("HH:mm")
              : reservation.time,
            direction: transfer.direction,
          }));
        }
      }

      return [
        {
          id: String(reservation.id),
          reservation,
          date: getReservationDate(reservation),
          time: reservation.time,
        },
      ];
    });
  }, [regularReservations]);

  const dateCellRender = (date) => {
    const dayEvents = calendarEvents.filter(
      (event) => event.date && dayjs(event.date).isSame(date, "day"),
    );

    return (
      <div>
        {dayEvents.map((event) => {
          const reservation = event.reservation;
          const type = reservation.activity?.type;
          const colors = serviceColors[type] || serviceColors.transfer;

          return (
            <Tooltip
              key={event.id}
              title={`${reservation.customer_name} - ${reservation.activity?.name || ""}`}
            >
              <CalendarEvent
                $background={colors.background}
                $color={colors.color}
              >
                {event.time} {reservation.customer_name}
                {event.direction === "return" ? " (Regresso)" : ""}
              </CalendarEvent>
            </Tooltip>
          );
        })}
      </div>
    );
  };

  const selectedDateEvents = calendarEvents.filter(
    (event) => event.date && dayjs(event.date).isSame(selectedDate, "day"),
  );

  return (
    <PageContainer>
      <PageHeader>
        <div>
          <Title level={2} style={{ margin: 0 }}>
            Reservas
          </Title>

          <Text type="secondary">
            Consulte e faça a gestão das reservas e pedidos personalizados.
          </Text>
        </div>

        <Segmented
          value={view}
          onChange={setView}
          options={[
            {
              label: "Tabela",
              value: "table",
              icon: <UnorderedListOutlined />,
            },
            {
              label: "Calendário",
              value: "calendar",
              icon: <CalendarOutlined />,
            },
          ]}
        />
      </PageHeader>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total de reservas"
              value={regularReservations.length}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Reservas pendentes"
              value={pendingReservations.length}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Verificações de disponibilidade"
              value={pendingAvailabilityChecks.length}
              styles={{ content: { color: "#d48806" } }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Pedidos por orçamentar"
              value={pendingCustomRequests.length}
              styles={{ content: { color: "#1677ff" } }}
            />
          </Card>
        </Col>
      </Row>

      {/* Custom requests */}
      <Card>
        <SectionHeader>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Pedidos personalizados
            </Title>

            <Text type="secondary">
              Pedidos de serviços personalizados e respetivos orçamentos.
            </Text>
          </div>

          <Tag color="processing">
            {pendingCustomRequests.length} por orçamentar
          </Tag>
        </SectionHeader>

        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            placeholder="Pesquisar cliente ou referência"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ width: 250 }}
            allowClear
          />

          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            style={{ width: 170 }}
            options={[
              { label: "Todos os serviços", value: "all" },
              { label: "Transfer", value: "transfer" },
              { label: "Passeio", value: "tour" },
              { label: "Experiência", value: "experience" },
            ]}
          />
        </Space>

        <Table
          rowKey="id"
          columns={customRequestColumns}
          dataSource={filteredCustomRequests}
          expandable={{
            expandedRowRender,
          }}
          pagination={{
            pageSize: 5,
            showSizeChanger: false,
          }}
          scroll={{ x: 1350 }}
          locale={{
            emptyText: (
              <Empty description="Não existem pedidos personalizados." />
            ),
          }}
        />
      </Card>

      {/* Availability checks */}
      <Card>
        <SectionHeader>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Verificações de disponibilidade
            </Title>

            <Text type="secondary">
              Reservas com mais de 8 passageiros, sujeitas a confirmação de
              disponibilidade e preço.
            </Text>
          </div>

          <Tag color="warning">
            {pendingAvailabilityChecks.length} por verificar
          </Tag>
        </SectionHeader>

        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            placeholder="Pesquisar cliente ou referência"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ width: 250 }}
            allowClear
          />

          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            style={{ width: 170 }}
            options={[
              { label: "Todos os serviços", value: "all" },
              { label: "Transfer", value: "transfer" },
              { label: "Passeio", value: "tour" },
              { label: "Experiência", value: "experience" },
            ]}
          />
        </Space>

        <Table
          rowKey="id"
          columns={availabilityColumns}
          dataSource={filteredAvailabilityChecks}
          expandable={{
            expandedRowRender,
          }}
          pagination={{
            pageSize: 5,
            showSizeChanger: false,
          }}
          scroll={{ x: 1350 }}
          locale={{
            emptyText: (
              <Empty description="Não existem pedidos de disponibilidade." />
            ),
          }}
        />
      </Card>

      {/* Regular reservations */}
      <Card>
        <SectionHeader>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Reservas
            </Title>

            <Text type="secondary">
              Reservas regulares e pedidos personalizados ou de disponibilidade
              confirmados.
            </Text>
          </div>

          <Space wrap>
            <Input
              placeholder="Pesquisar cliente ou referência"
              prefix={<SearchOutlined />}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              style={{ width: 230 }}
              allowClear
            />

            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              style={{ width: 160 }}
              options={[
                { label: "Todos os serviços", value: "all" },
                { label: "Transfer", value: "transfer" },
                { label: "Passeio", value: "tour" },
                { label: "Experiência", value: "experience" },
              ]}
            />

            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 150 }}
              options={[
                { label: "Todos os estados", value: "all" },
                { label: "Confirmada", value: "confirmed" },
                { label: "Pendente", value: "pending" },
                { label: "Cancelada", value: "cancelled" },
              ]}
            />
          </Space>
        </SectionHeader>

        {view === "table" ? (
          <Table
            rowKey="id"
            columns={regularColumns}
            dataSource={filteredReservations}
            expandable={{
              expandedRowRender,
            }}
            pagination={{
              pageSize: 8,
              showSizeChanger: true,
            }}
            scroll={{ x: 1100 }}
            locale={{
              emptyText: "Não foram encontradas reservas.",
            }}
          />
        ) : (
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={15}>
              <Calendar
                value={selectedDate}
                onSelect={setSelectedDate}
                cellRender={(date, info) =>
                  info.type === "date" ? dateCellRender(date) : info.originNode
                }
              />
            </Col>

            <Col xs={24} lg={9}>
              <Card
                size="small"
                title={`Reservas de ${selectedDate.format("DD/MM/YYYY")}`}
              >
                {selectedDateEvents.length ? (
                  <Space
                    direction="vertical"
                    style={{ width: "100%" }}
                    size="middle"
                  >
                    {selectedDateEvents.map((event) => {
                      const reservation = event.reservation;

                      return (
                        <Card key={event.id} size="small" type="inner">
                          <Space
                            direction="vertical"
                            size={4}
                            style={{ width: "100%" }}
                          >
                            <Text strong>{reservation.customer_name}</Text>

                            <Text type="secondary">
                              {reservation.activity?.name} · {event.time}
                            </Text>

                            {event.direction && (
                              <Tag>
                                {event.direction === "return"
                                  ? "Regresso"
                                  : "Ida"}
                              </Tag>
                            )}

                            <Text>
                              {getPassengerRange(reservation.passengers)}{" "}
                              passageiros ·{" "}
                              {formatPrice(reservation.total_price)}
                            </Text>

                            {renderStatus(getReservationStatus(reservation))}
                          </Space>
                        </Card>
                      );
                    })}
                  </Space>
                ) : (
                  <Empty description="Sem reservas nesta data." />
                )}
              </Card>
            </Col>
          </Row>
        )}
      </Card>
      <Modal
        title={
          quoteRequest?.total_price == null
            ? "Orçamentar pedido"
            : "Editar orçamento"
        }
        forceRender
        forceRender
        open={Boolean(quoteRequest)}
        onCancel={() => !quoting && setQuoteRequest(null)}
        onOk={() => quoteForm.submit()}
        okText="Guardar orçamento"
        cancelText="Cancelar"
        confirmLoading={quoting}
        closable={!quoting}
        maskClosable={!quoting}
      >
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Cliente">
            {quoteRequest?.customer_name}
          </Descriptions.Item>
          <Descriptions.Item label="Serviço">
            {quoteRequest?.activity?.name}
          </Descriptions.Item>
          <Descriptions.Item label="Passageiros">
            {getPassengerRange(quoteRequest?.passengers)}
          </Descriptions.Item>
        </Descriptions>
        <Divider />
        <Form
          form={quoteForm}
          layout="vertical"
          onFinish={submitQuote}
          disabled={quoting}
        >
          <Form.Item
            label="Valor total do orçamento (€)"
            name="total_price"
            rules={[
              {
                required: true,
                message: "Introduza o valor do orçamento.",
              },
              {
                type: "number",
                min: 0.01,
                message: "O valor deve ser superior a zero.",
              },
            ]}
          >
            <InputNumber min={0.01} precision={2} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Notas" name="notes" rules={[{ max: 5000 }]}>
            <Input.TextArea
              rows={6}
              maxLength={5000}
              showCount
              placeholder="Introduza informações adicionais, itinerário proposto, condições do serviço ou outras observações."
            />
          </Form.Item>
          <Text type="secondary">
            O orçamento não confirma automaticamente a reserva.
          </Text>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default Reservations;
