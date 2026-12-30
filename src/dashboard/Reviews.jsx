import React, { useMemo, useState } from "react";
import styled from "styled-components";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Rate,
  Row,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  StarFilled,
  GoogleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { TextArea } = Input;

const initialReviews = [
  {
    id: 1,
    customer_name: "Amanda Vincent",
    review_text: "Had the best adventures around Madeira. Highly recommended!",
    rating: 5,
    review_date: "2026-11-18",
    google_url: "",
    featured: true,
    display_order: 1,
  },
  {
    id: 2,
    customer_name: "Ray Skelly",
    review_text: "An amazing day out exploring the beautiful island.",
    rating: 5,
    review_date: "2026-10-25",
    google_url: "",
    featured: true,
    display_order: 2,
  },
  {
    id: 3,
    customer_name: "Anna Aumeistere",
    review_text: "Great experience and very friendly service.",
    rating: 5,
    review_date: "2026-10-12",
    google_url: "",
    featured: false,
    display_order: 3,
  },
  {
    id: 4,
    customer_name: "James Wilson",
    review_text:
      "Everything was perfectly organised. The driver was punctual and very friendly.",
    rating: 5,
    review_date: "2026-09-20",
    google_url: "",
    featured: false,
    display_order: 4,
  },
  {
    id: 5,
    customer_name: "Sophie Martin",
    review_text:
      "The experience was nice, although the schedule could have been better organised.",
    rating: 4,
    review_date: "2026-08-14",
    google_url: "",
    featured: false,
    display_order: 5,
  },
  {
    id: 6,
    customer_name: "Michael Brown",
    review_text:
      "Absolutely wonderful! One of the highlights of our holiday in Madeira.",
    rating: 5,
    review_date: "2026-07-30",
    google_url: "",
    featured: true,
    display_order: 6,
  },
  {
    id: 7,
    customer_name: "Laura Smith",
    review_text:
      "Very good service and a beautiful route. Would definitely recommend it.",
    rating: 5,
    review_date: "2026-06-22",
    google_url: "",
    featured: false,
    display_order: 7,
  },
];

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
`;

const StatsCard = styled(Card)`
  height: 100%;

  .ant-card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
`;

const StatLabel = styled(Text)`
  color: #777;
  font-size: 13px;
`;

const ReviewText = styled.div`
  max-width: 420px;
  white-space: normal;
  line-height: 1.5;
`;

const CustomerName = styled.div`
  font-weight: 600;
`;

const OrderControls = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Reviews = () => {
  const [reviews, setReviews] = useState(initialReviews);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [form] = Form.useForm();

  const sortedReviews = useMemo(
    () => [...reviews].sort((a, b) => a.display_order - b.display_order),
    [reviews],
  );

  const averageRating = useMemo(() => {
    if (!reviews.length) return "0.0";

    return (
      reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    ).toFixed(1);
  }, [reviews]);

  const featuredCount = reviews.filter((review) => review.featured).length;

  const openAddModal = () => {
    setEditingReview(null);
    form.resetFields();
    form.setFieldsValue({
      rating: 5,
      featured: false,
      review_date: dayjs(),
    });
    setModalOpen(true);
  };

  const openEditModal = (review) => {
    setEditingReview(review);
    form.setFieldsValue({
      ...review,
      review_date: review.review_date ? dayjs(review.review_date) : null,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      const formattedReview = {
        ...values,
        review_date: values.review_date
          ? values.review_date.format("YYYY-MM-DD")
          : null,
        google_url: values.google_url || "",
      };

      if (editingReview) {
        setReviews((current) =>
          current.map((review) =>
            review.id === editingReview.id
              ? { ...review, ...formattedReview }
              : review,
          ),
        );
        message.success("Avaliação atualizada com sucesso.");
      } else {
        const newReview = {
          id: Math.max(0, ...reviews.map((review) => review.id)) + 1,
          ...formattedReview,
          display_order: reviews.length + 1,
        };

        setReviews((current) => [...current, newReview]);
        message.success("Avaliação adicionada com sucesso.");
      }

      setModalOpen(false);
      form.resetFields();
    } catch (error) {
      // Form validation errors are handled by Ant Design.
    }
  };

  const handleDelete = (id) => {
    setReviews((current) =>
      current
        .filter((review) => review.id !== id)
        .map((review, index) => ({
          ...review,
          display_order: index + 1,
        })),
    );

    message.success("Avaliação eliminada.");
  };

  const toggleFeatured = (id, featured) => {
    setReviews((current) =>
      current.map((review) =>
        review.id === id ? { ...review, featured } : review,
      ),
    );
  };

  const moveReview = (id, direction) => {
    const current = [...sortedReviews];
    const index = current.findIndex((review) => review.id === id);
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= current.length) return;

    [current[index], current[newIndex]] = [current[newIndex], current[index]];

    setReviews(
      current.map((review, position) => ({
        ...review,
        display_order: position + 1,
      })),
    );
  };

  const columns = [
    {
      title: "Ordem",
      dataIndex: "display_order",
      width: 110,
      render: (_, record, index) => (
        <OrderControls>
          <Text strong>{index + 1}</Text>
          <Button
            type="text"
            size="small"
            icon={<ArrowUpOutlined />}
            disabled={index === 0}
            onClick={() => moveReview(record.id, -1)}
          />
          <Button
            type="text"
            size="small"
            icon={<ArrowDownOutlined />}
            disabled={index === sortedReviews.length - 1}
            onClick={() => moveReview(record.id, 1)}
          />
        </OrderControls>
      ),
    },
    {
      title: "Cliente",
      dataIndex: "customer_name",
      render: (name) => <CustomerName>{name}</CustomerName>,
    },
    {
      title: "Avaliação",
      dataIndex: "rating",
      width: 150,
      render: (rating) => <Rate disabled value={rating} />,
    },
    {
      title: "Comentário",
      dataIndex: "review_text",
      render: (text) => <ReviewText>{text}</ReviewText>,
    },
    {
      title: "Data",
      dataIndex: "review_date",
      width: 120,
      render: (date) => (date ? dayjs(date).format("DD/MM/YYYY") : "—"),
    },
    {
      title: "Destaque",
      dataIndex: "featured",
      width: 110,
      render: (featured, record) => (
        <Switch
          checked={featured}
          checkedChildren={<StarFilled />}
          onChange={(checked) => toggleFeatured(record.id, checked)}
        />
      ),
    },
    {
      title: "Ações",
      key: "actions",
      width: 110,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          />
          <Popconfirm
            title="Eliminar avaliação"
            description="Tem a certeza de que pretende eliminar esta avaliação?"
            okText="Eliminar"
            cancelText="Cancelar"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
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
          <Title level={2} style={{ margin: 0 }}>
            Avaliações
          </Title>
          <Text type="secondary">
            Gere as avaliações do Google apresentadas no website.
          </Text>
        </div>

        <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
          Adicionar avaliação
        </Button>
      </PageHeader>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <StatsCard>
            <StatLabel>Total de avaliações</StatLabel>
            <StatValue>{reviews.length}</StatValue>
          </StatsCard>
        </Col>

        <Col xs={24} sm={8}>
          <StatsCard>
            <StatLabel>Classificação média</StatLabel>
            <Space align="center">
              <StatValue>{averageRating}</StatValue>
              <Rate disabled allowHalf value={Number(averageRating)} />
            </Space>
          </StatsCard>
        </Col>

        <Col xs={24} sm={8}>
          <StatsCard>
            <StatLabel>Avaliações em destaque</StatLabel>
            <StatValue>{featuredCount}</StatValue>
          </StatsCard>
        </Col>
      </Row>

      <Card
        title={
          <Space>
            <GoogleOutlined />
            Avaliações apresentadas no website
          </Space>
        }
        extra={<Tag color="blue">{reviews.length} avaliações</Tag>}
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={sortedReviews}
          pagination={false}
          scroll={{ x: 1000 }}
          locale={{
            emptyText: "Ainda não existem avaliações.",
          }}
        />
      </Card>

      <Modal
        title={editingReview ? "Editar avaliação" : "Adicionar avaliação"}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        onOk={handleSave}
        okText="Guardar"
        cancelText="Cancelar"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Form.Item
            name="customer_name"
            label="Nome do cliente"
            rules={[
              { required: true, message: "Introduza o nome do cliente." },
            ]}
          >
            <Input placeholder="Ex.: John Smith" />
          </Form.Item>

          <Form.Item
            name="review_text"
            label="Comentário"
            rules={[{ required: true, message: "Introduza o comentário." }]}
          >
            <TextArea
              rows={4}
              placeholder="Copie o comentário original do Google..."
            />
          </Form.Item>

          <Form.Item
            name="rating"
            label="Classificação"
            rules={[
              { required: true, message: "Selecione uma classificação." },
            ]}
          >
            <Rate />
          </Form.Item>

          <Form.Item name="review_date" label="Data da avaliação">
            <DatePicker
              style={{ width: "100%" }}
              format="DD/MM/YYYY"
              placeholder="Selecionar data"
            />
          </Form.Item>

          <Form.Item name="google_url" label="Link da avaliação no Google">
            <Input placeholder="https://..." />
          </Form.Item>

          <Form.Item
            name="featured"
            label="Destacar avaliação"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default Reviews;
