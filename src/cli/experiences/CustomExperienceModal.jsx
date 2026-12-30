import { Input, Modal, message, Form, Select, DatePicker } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { colors } from "../../styles";
import { useDispatch, useSelector } from "react-redux";
import { createExperienceReservation } from "../../redux/redux-modules/reservation/actions";
import PhoneInput from "antd-phone-input";
import { text as en } from "../../assets/en/experience";
import { text as pt } from "../../assets/pt/experience";

const { TextArea } = Input;

const CustomerForm = styled.section`
  margin: 30px 0px;

  h3 {
    margin-bottom: 20px;
  }

  .customer-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;

    @media (max-width: 600px) {
      grid-template-columns: 1fr;
    }
  }

  .suggestion-field {
    margin-top: 15px;
  }

  .disclaimer {
    margin-top: 15px;
    padding: 12px 15px;
    background-color: #f7f8fa;
    border-left: 3px solid ${colors.primary};
    border-radius: 5px;
    color: #666;
    font-size: 13px;
    line-height: 1.6;
  }

  .intro {
    margin-bottom: 25px;
    line-height: 1.6;
  }
`;

const translations = { en, pt };

const passengerOptions = [
  { label: "1–4", value: 4 },
  { label: "5–8", value: 8 },
  { label: "+8", value: 9 },
];

const disabledDate = (current) => {
  return current && !current.isAfter(dayjs(), "day");
};

const timeOptions = Array.from({ length: 33 }, (_, index) => {
  const hours = String(8 + Math.floor(index / 4)).padStart(2, "0");
  const minutes = String((index % 4) * 15).padStart(2, "0");
  const time = `${hours}:${minutes}`;

  return { label: time, value: time };
});

function CustomExperienceModal(props) {
  const { open, id } = props;

  const language = useSelector((state) => state.application.language);
  const text = translations[language] ?? translations.en;

  const dispatch = useDispatch();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({
        phone: { prefix: "351" },
      });
    }
  }, [id, open, form]);

  const onFinish = async (customer) => {
    const payload = {
      activity_id: id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      passengers: customer.passengers,
      suggestion: customer.suggestion,
      date: customer.date.format("YYYY-MM-DD"),
      time: customer.time,
    };

    try {
      setSubmitting(true);

      await dispatch(createExperienceReservation(payload));

      message.success("Custom experience request submitted successfully!");

      props.setOpenModal(false);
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
    <Modal
      title="Create your custom experience"
      open={open}
      onCancel={() => props.setOpenModal(false)}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      width={1000}
      destroyOnHidden
    >
      <p className="intro">
        Have a different levada walk or hiking trail in mind? Let us know which
        route you'd like to explore! Share your suggestion with us and we'll
        review its feasibility and help arrange the experience.
      </p>

      <CustomerForm>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            passengers: 4,
            phone: { prefix: "351" },
          }}
        >
          <h3>Your details</h3>

          <div className="customer-fields">
            <Form.Item
              label={text.form.name}
              name="name"
              rules={[
                {
                  required: true,
                  message: "Please enter your name.",
                },
              ]}
            >
              <Input size="large" placeholder={text.form.name} />
            </Form.Item>

            <Form.Item
              label={text.form.email}
              name="email"
              rules={[
                {
                  required: true,
                  message: "Please enter your email.",
                },
                {
                  type: "email",
                  message: "Please enter a valid email.",
                },
              ]}
            >
              <Input size="large" placeholder={text.form.email} />
            </Form.Item>

            <Form.Item
              label={text.form.phone}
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
                placeholder={text.form.phone}
              />
            </Form.Item>

            <Form.Item
              label={text.form.passengers}
              name="passengers"
              rules={[
                {
                  required: true,
                  message: "Please select the number of passengers.",
                },
              ]}
            >
              <Select
                size="large"
                options={passengerOptions}
                style={{ width: "100%" }}
              />
            </Form.Item>
            <Form.Item
              label={text.form.date}
              name="date"
              rules={[
                {
                  required: true,
                  message: "Please select your preferred date.",
                },
              ]}
            >
              <DatePicker
                size="large"
                format="DD/MM/YYYY"
                disabledDate={disabledDate}
                style={{ width: "100%" }}
                placeholder={text.form.date}
              />
            </Form.Item>

            <Form.Item
              label={text.form.time}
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
                style={{ width: "100%" }}
                placeholder={text.form.time}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          </div>

          <h3>Tell us about your ideal experience</h3>

          <Form.Item
            className="suggestion-field"
            name="suggestion"
            rules={[
              {
                required: true,
                message: "Please describe your suggested walk or hike.",
              },
            ]}
          >
            <TextArea
              rows={5}
              maxLength={2000}
              showCount
              placeholder="Tell us which levada or hiking trail you'd like to explore. You can include the route name, preferred location, approximate duration, or any other details that might help us understand your idea."
            />
          </Form.Item>

          <div className="disclaimer">
            Please note that submitting a suggestion does not guarantee
            availability or confirmation. All proposed walks and hikes are
            subject to route accessibility, safety conditions and guide
            availability. Our team will review your request and contact you with
            further details.
          </div>
        </Form>
      </CustomerForm>
    </Modal>
  );
}

export default CustomExperienceModal;
