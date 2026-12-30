import React, { useState } from "react";
import styled from "styled-components";
import dayjs from "dayjs";
import PhoneInput from "antd-phone-input";
import { colors, SectionContainer } from "../../styles";
import {
  Button,
  Row,
  Col,
  Form,
  Input,
  Space,
  Select,
  DatePicker,
  message,
} from "antd";

const Container = styled(SectionContainer)`
  position: relative;
  padding: 50px 0 0;
  box-sizing: border-box;
  background-color: ${colors.lightPrimary};
  box-shadow: 0 0 0 100vmax ${colors.lightPrimary};
  clip-path: inset(0 -100vmax);
`;

const Contact = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;

  h3 {
    font-size: clamp(20px, 3vw, 36px);
    margin-bottom: 5px;
  }

  p {
    font-size: clamp(16px, 2vw, 22px);
    margin-bottom: 0;
  }
`;

export const FormContainer = styled.section`
  margin-top: 80px;
  background-color: #f9faf5;
  padding: 50px;
  border-top-left-radius: 40px;
  border-top-right-radius: 40px;

  h3 {
    font-size: clamp(28px, 3vw, 50px);
    text-align: center;
    margin-bottom: 35px;
  }

  .submit-button {
    border: 0;
    background: transparent;
    box-shadow: none;
    padding: 0;
    cursor: pointer;
    height: 45px;

    img {
      height: 100%;
    }
  }

  @media (max-width: 768px) {
    padding: 30px 20px;
    margin-top: 50px;
  }
`;

const passengerOptions = [
  { label: "1–4 passengers", value: 4 },
  { label: "5–8 passengers", value: 8 },
  { label: "+8 passengers", value: 9 },
];

const timeOptions = Array.from({ length: 96 }, (_, index) => {
  const hours = String(Math.floor(index / 4)).padStart(2, "0");
  const minutes = String((index % 4) * 15).padStart(2, "0");
  const time = `${hours}:${minutes}`;

  return { label: time, value: time };
});

function TransferForm({ onSubmit, customTransferId }) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const disabledDate = (current) => {
    return current && !current.isAfter(dayjs(), "day");
  };

  const handleFinish = async (values) => {
    if (!onSubmit) {
      message.error("Transfer submission is not configured.");
      return;
    }

    const payload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      pickup: values.pickup.trim(),
      destination: values.destination.trim(),
      passengers: values.passengers,
      date: values.date.format("YYYY-MM-DD"),
      time: values.time,
      activity_id: customTransferId,
    };

    try {
      setSubmitting(true);

      await onSubmit(payload);

      message.success("Your custom transfer request has been submitted!");

      form.resetFields();
      form.setFieldsValue({
        phone: { countryCode: 351 },
      });
    } catch (error) {
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container>
      <Contact>
        <div>
          <h3>Other destinations?</h3>
          <p>Talk with us for custom transfers anywhere on the island.</p>
        </div>
      </Contact>

      <FormContainer>
        <h3>Request your custom transfer</h3>

        <Form
          form={form}
          onFinish={handleFinish}
          initialValues={{
            phone: { countryCode: 351 },
          }}
          layout="vertical"
          requiredMark="optional"
        >
          <Row gutter={[16, 8]}>
            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Name"
                name="name"
                rules={[{ required: true, message: "Please enter your name." }]}
              >
                <Input size="large" placeholder="Your name" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please enter your email." },
                  { type: "email", message: "Please enter a valid email." },
                ]}
              >
                <Input size="large" placeholder="Your email address" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Phone number"
                name="phone"
                rules={[
                  {
                    required: true,
                    message: "Please enter your phone number.",
                  },
                ]}
              >
                <PhoneInput
                  size="large"
                  distinct={false}
                  enableSearch
                  placeholder="Your phone number"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Pickup address"
                name="pickup"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please enter your pickup address.",
                  },
                ]}
              >
                <Input
                  size="large"
                  placeholder="Where should we pick you up?"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Destination address"
                name="destination"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please enter your destination.",
                  },
                ]}
              >
                <Input size="large" placeholder="Where would you like to go?" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Number of passengers"
                name="passengers"
                rules={[
                  {
                    required: true,
                    message: "Please select the passenger range.",
                  },
                ]}
              >
                <Select
                  size="large"
                  options={passengerOptions}
                  placeholder="Select passenger range"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Transfer date"
                name="date"
                rules={[
                  {
                    required: true,
                    message: "Please select your transfer date.",
                  },
                ]}
              >
                <DatePicker
                  size="large"
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  disabledDate={disabledDate}
                  placeholder="Select date"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12} lg={8}>
              <Form.Item
                label="Preferred transfer time"
                name="time"
                rules={[
                  {
                    required: true,
                    message: "Please select your preferred time.",
                  },
                ]}
              >
                <Select
                  size="large"
                  options={timeOptions}
                  showSearch
                  optionFilterProp="label"
                  placeholder="Select time"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row justify="end">
            <Col>
              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  htmlType="submit"
                  loading={submitting}
                  className="submit-button"
                  aria-label="Submit custom transfer request"
                >
                  <img src="/icons/primary_arrow.svg" alt="" />
                </Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </FormContainer>
    </Container>
  );
}

export default TransferForm;
