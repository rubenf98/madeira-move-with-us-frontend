import React from "react";
import {
  Card,
  Col,
  Row,
  Statistic,
  Table,
  Tag,
  Typography,
  Button,
  Progress,
  Space,
} from "antd";
import {
  CalendarOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  StarOutlined,
  ArrowUpOutlined,
  ArrowRightOutlined,
  CarOutlined,
  CompassOutlined,
  EnvironmentOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

// -----------------------------------------------------------------------------
// DADOS DE EXEMPLO - Substituir posteriormente pelos dados da API
// -----------------------------------------------------------------------------

const dashboardStats = {
  totalReservations: 248,
  reservationsChange: 12.5,
  totalRevenue: 18450,
  revenueChange: 8.2,
  pendingReservations: 12,
  totalReviews: 86,
  averageRating: 4.9,
};

const reservationBreakdown = [
  { type: "Transfers", count: 112, color: "#69b987", icon: <CarOutlined /> },
  { type: "Passeios", count: 78, color: "#e5aa65", icon: <CompassOutlined /> },
  {
    type: "Experiências",
    count: 58,
    color: "#7c9bd1",
    icon: <EnvironmentOutlined />,
  },
];

const recentReservations = [
  {
    id: 1024,
    customer: "John Smith",
    email: "john.smith@email.com",
    type: "Transfer",
    date: "28 dez. 2026",
    passengers: 2,
    amount: 45,
    status: "confirmed",
  },
  {
    id: 1025,
    customer: "Anna Brown",
    email: "anna.brown@email.com",
    type: "Passeio",
    date: "29 dez. 2026",
    passengers: 4,
    amount: 180,
    status: "pending",
  },
  {
    id: 1026,
    customer: "Peter Jones",
    email: "peter.jones@email.com",
    type: "Experiência",
    date: "30 dez. 2026",
    passengers: 2,
    amount: 75,
    status: "confirmed",
  },
  {
    id: 1027,
    customer: "Maria Garcia",
    email: "maria.garcia@email.com",
    type: "Transfer",
    date: "31 dez. 2026",
    passengers: 3,
    amount: 60,
    status: "pending",
  },
  {
    id: 1028,
    customer: "David Wilson",
    email: "david.wilson@email.com",
    type: "Passeio",
    date: "02 jan. 2027",
    passengers: 5,
    amount: 220,
    status: "confirmed",
  },
];

const pendingRequests = [
  {
    id: 204,
    customer: "Sarah Miller",
    type: "Passeio personalizado",
    date: "27 dez. 2026",
  },
  {
    id: 205,
    customer: "Thomas White",
    type: "Experiência personalizada",
    date: "27 dez. 2026",
  },
  {
    id: 206,
    customer: "Emma Davis",
    type: "Passeio personalizado",
    date: "26 dez. 2026",
  },
];

const latestReviews = [
  {
    id: 1,
    name: "Amanda Vincent",
    rating: 5,
    comment: "Had the best adventures around Madeira. Highly recommended!",
    date: "26 dez. 2026",
  },
  {
    id: 2,
    name: "Ray Skelly",
    rating: 5,
    comment: "An amazing day out exploring the beautiful island.",
    date: "24 dez. 2026",
  },
  {
    id: 3,
    name: "Anna Aumeistere",
    rating: 4,
    comment: "Great experience and very friendly service.",
    date: "22 dez. 2026",
  },
];

// -----------------------------------------------------------------------------
// ESTILOS
// -----------------------------------------------------------------------------

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  flex-wrap: wrap;
  gap: 15px;

  h2 {
    margin: 0 !important;
  }
`;

const StatCard = styled(Card)`
  height: 100%;
  border-radius: 12px;
  border: 1px solid #eee;

  .ant-statistic-title {
    color: #777;
    font-size: 14px;
  }

  .ant-statistic-content {
    font-weight: 600;
  }

  .stat-icon {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
  }

  .stat-footer {
    margin-top: 15px;
    font-size: 12px;
  }
`;

const DashboardCard = styled(Card)`
  height: 100%;
  border-radius: 12px;
  border: 1px solid #eee;

  .ant-card-head {
    min-height: 60px;
  }

  .ant-card-head-title {
    font-weight: 600;
  }
`;

const BreakdownItem = styled.div`
  margin-bottom: 22px;

  .breakdown-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .breakdown-label {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .breakdown-icon {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    font-size: 16px;
  }
`;

const ReviewItem = styled.div`
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .review-header {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 5px;
  }

  .review-stars {
    color: #e6a23c;
    letter-spacing: 2px;
  }
`;

const QuickActionButton = styled(Button)`
  height: auto;
  padding: 15px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  white-space: normal;

  .action-icon {
    font-size: 22px;
    color: #399b65;
  }

  .action-description {
    font-size: 12px;
    color: #888;
  }
`;

// -----------------------------------------------------------------------------
// COMPONENTE
// -----------------------------------------------------------------------------

function DashboardHome() {
  const navigate = useNavigate();

  const reservationColumns = [
    {
      title: "Referência",
      dataIndex: "id",
      key: "id",
      render: (id) => <Text strong>#{id}</Text>,
    },
    {
      title: "Cliente",
      dataIndex: "customer",
      key: "customer",
      render: (name, record) => (
        <div>
          <Text strong>{name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.email}
          </Text>
        </div>
      ),
    },
    {
      title: "Serviço",
      dataIndex: "type",
      key: "type",
      render: (type) => {
        const colors = {
          Transfer: "green",
          Passeio: "orange",
          Experiência: "blue",
        };

        return <Tag color={colors[type]}>{type}</Tag>;
      },
    },
    {
      title: "Data",
      dataIndex: "date",
      key: "date",
    },
    {
      title: "Passageiros",
      dataIndex: "passengers",
      key: "passengers",
      align: "center",
    },
    {
      title: "Valor",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => `€${amount.toFixed(2)}`,
    },
    {
      title: "Estado",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "confirmed" ? "success" : "warning"}>
          {status === "confirmed" ? "CONFIRMADA" : "PENDENTE"}
        </Tag>
      ),
    },
  ];

  return (
    <>
      <PageHeader>
        <div>
          <Title level={2}>Visão geral</Title>
          <Text type="secondary">
            Consulte aqui o estado atual do seu negócio.
          </Text>
        </div>
      </PageHeader>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={8}>
          <StatCard>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Statistic
                title="Total de reservas"
                value={dashboardStats.totalReservations}
              />
              <div
                className="stat-icon"
                style={{ background: "#e8f5ed", color: "#399b65" }}
              >
                <CalendarOutlined />
              </div>
            </div>
            <div className="stat-footer">
              <Text type="success">
                <ArrowUpOutlined /> {dashboardStats.reservationsChange}%
              </Text>
              <Text type="secondary"> em relação ao mês anterior</Text>
            </div>
          </StatCard>
        </Col>

        <Col xs={24} sm={12} xl={8}>
          <StatCard>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Statistic
                title="Receita total"
                value={dashboardStats.totalRevenue}
                prefix="€"
                precision={2}
              />
              <div
                className="stat-icon"
                style={{ background: "#fff3e5", color: "#d9943e" }}
              >
                <DollarOutlined />
              </div>
            </div>
            <div className="stat-footer">
              <Text type="success">
                <ArrowUpOutlined /> {dashboardStats.revenueChange}%
              </Text>
              <Text type="secondary"> em relação ao mês anterior</Text>
            </div>
          </StatCard>
        </Col>

        <Col xs={24} sm={12} xl={8}>
          <StatCard>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Statistic
                title="Reservas pendentes"
                value={dashboardStats.pendingReservations}
              />
              <div
                className="stat-icon"
                style={{ background: "#fff7e6", color: "#d99b35" }}
              >
                <ClockCircleOutlined />
              </div>
            </div>
            <div className="stat-footer">
              <Text type="secondary">Reservas a aguardar confirmação</Text>
            </div>
          </StatCard>
        </Col>
      </Row>

      {/* DISTRIBUIÇÃO DE RESERVAS E PEDIDOS PENDENTES */}
      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={24} lg={14}>
          <DashboardCard title="Distribuição de reservas">
            <Text type="secondary">
              Distribuição das reservas por tipo de serviço.
            </Text>

            <div style={{ marginTop: 25 }}>
              {reservationBreakdown.map((item) => {
                const percentage = (
                  (item.count / dashboardStats.totalReservations) *
                  100
                ).toFixed(1);

                return (
                  <BreakdownItem key={item.type}>
                    <div className="breakdown-header">
                      <div className="breakdown-label">
                        <div
                          className="breakdown-icon"
                          style={{
                            background: `${item.color}20`,
                            color: item.color,
                          }}
                        >
                          {item.icon}
                        </div>
                        <Text strong>{item.type}</Text>
                      </div>

                      <Text>
                        <strong>{item.count}</strong> ({percentage}%)
                      </Text>
                    </div>

                    <Progress
                      percent={Number(percentage)}
                      showInfo={false}
                      strokeColor={item.color}
                      trailColor="#f1f1f1"
                    />
                  </BreakdownItem>
                );
              })}
            </div>
          </DashboardCard>
        </Col>

        <Col xs={24} lg={10}>
          <DashboardCard
            title="Pedidos personalizados pendentes"
            extra={
              <Button
                type="link"
                onClick={() => navigate("/dashboard/reservations")}
              >
                Ver todos
              </Button>
            }
          >
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                style={{
                  padding: "14px 0",
                  borderBottom: "1px solid #f0f0f0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <Text strong>{request.customer}</Text>
                  <Tag color="warning">Pendente</Tag>
                </div>

                <Text type="secondary">{request.type}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Pedido recebido a {request.date}
                </Text>
              </div>
            ))}

            <Button
              type="link"
              block
              style={{ marginTop: 10 }}
              onClick={() => navigate("/dashboard/reservations")}
            >
              Gerir pedidos <ArrowRightOutlined />
            </Button>
          </DashboardCard>
        </Col>
      </Row>

      {/* RESERVAS RECENTES */}
      <Row style={{ marginTop: 20 }}>
        <Col span={24}>
          <DashboardCard
            title="Reservas recentes"
            extra={
              <Button
                type="link"
                onClick={() => navigate("/dashboard/reservations")}
              >
                Ver todas <ArrowRightOutlined />
              </Button>
            }
          >
            <Table
              columns={reservationColumns}
              dataSource={recentReservations}
              rowKey="id"
              pagination={false}
              scroll={{ x: 900 }}
            />
          </DashboardCard>
        </Col>
      </Row>

      {/* AVALIAÇÕES RECENTES */}
      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={24} lg={14}>
          <DashboardCard
            title="Avaliações recentes"
            extra={
              <Button
                type="link"
                onClick={() => navigate("/dashboard/reviews")}
              >
                Gerir avaliações
              </Button>
            }
          >
            {latestReviews.map((review) => (
              <ReviewItem key={review.id}>
                <div className="review-header">
                  <Text strong>{review.name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {review.date}
                  </Text>
                </div>

                <div className="review-stars">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </div>

                <Text type="secondary">{review.comment}</Text>
              </ReviewItem>
            ))}
          </DashboardCard>
        </Col>

        {/* ACESSOS RÁPIDOS */}
        <Col xs={24} lg={10}>
          <DashboardCard title="Acessos rápidos">
            <Row gutter={[12, 12]}>
              <Col span={12}>
                <QuickActionButton
                  block
                  onClick={() => navigate("/dashboard/tours")}
                >
                  <CompassOutlined className="action-icon" />
                  <div>
                    <Text strong>Adicionar passeio</Text>
                    <br />
                    <Text className="action-description">
                      Criar um novo passeio
                    </Text>
                  </div>
                </QuickActionButton>
              </Col>

              <Col span={12}>
                <QuickActionButton
                  block
                  onClick={() => navigate("/dashboard/transfers")}
                >
                  <CarOutlined className="action-icon" />
                  <div>
                    <Text strong>Adicionar transfer</Text>
                    <br />
                    <Text className="action-description">
                      Criar um novo transfer
                    </Text>
                  </div>
                </QuickActionButton>
              </Col>

              <Col span={12}>
                <QuickActionButton
                  block
                  onClick={() => navigate("/dashboard/experiences")}
                >
                  <EnvironmentOutlined className="action-icon" />
                  <div>
                    <Text strong>Adicionar experiência</Text>
                    <br />
                    <Text className="action-description">
                      Criar uma nova experiência
                    </Text>
                  </div>
                </QuickActionButton>
              </Col>

              <Col span={12}>
                <QuickActionButton
                  block
                  onClick={() => navigate("/dashboard/reviews")}
                >
                  <StarOutlined className="action-icon" />
                  <div>
                    <Text strong>Adicionar avaliação</Text>
                    <br />
                    <Text className="action-description">
                      Adicionar uma avaliação de cliente
                    </Text>
                  </div>
                </QuickActionButton>
              </Col>
            </Row>
          </DashboardCard>
        </Col>
      </Row>
    </>
  );
}

export default DashboardHome;
