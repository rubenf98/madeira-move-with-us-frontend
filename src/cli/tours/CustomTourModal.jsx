import { Input, Modal, message, Form, Select, DatePicker } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { colors } from "../../styles";
import MapComponent from "./MapComponent";
import WriteTour from "./WriteTour";
import SurpriseTour from "./SurpriseTour";
import { useDispatch, useSelector } from "react-redux";
import { createTourReservation } from "../../redux/redux-modules/reservation/actions";
import PhoneInput from "antd-phone-input";
import { text as en } from "../../assets/en/tour";
import { text as pt } from "../../assets/pt/tour";

const CategoryPicker = styled.section`
  display: flex;
  justify-content: space-between;
  gap: 20px;

  .category {
    background-color: #f9f9f9;
    border-radius: 12px;
    width: 33%;
    border: 2px solid lightgray;
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0px 10px;
    box-sizing: border-box;

    img {
      margin: auto;
      display: block;
      margin-top: 20px;
      height: 40px;
    }

    h3 {
      text-align: center;
    }

    p {
      text-align: center;
    }
  }

  .active {
    border-color: ${colors.primary};
  }

  @media (max-width: 600px) {
    flex-direction: column;

    .category {
      width: 100%;
    }
  }
`;

const FormContainer = styled.section`
  padding: 30px 0px;
`;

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
`;

const translations = { en, pt };

const disabledDate = (current) => {
  return current && !current.isAfter(dayjs(), "day");
};

const timeOptions = Array.from({ length: 33 }, (_, index) => {
  const hours = String(8 + Math.floor(index / 4)).padStart(2, "0");
  const minutes = String((index % 4) * 15).padStart(2, "0");
  const time = `${hours}:${minutes}`;

  return { label: time, value: time };
});

function CustomTourModal(props) {
  const { open, id } = props;

  const language = useSelector((state) => state.application.language);
  const text = translations[language] ?? translations.en;

  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const [active, setActive] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState({
    activity_id: id,
    requested_places: "",
    map_locations: [],
    interests: "",
  });

  // Reset form whenever a custom tour is opened.
  useEffect(() => {
    if (open) {
      setActive(1);

      setData({
        activity_id: id,
        requested_places: "",
        map_locations: [],
        interests: "",
      });

      form.resetFields();
      form.setFieldsValue({
        passengers: 4,
      });
    }
  }, [id, open, form]);

  const forms = [
    <WriteTour key="write" data={data} setData={setData} />,
    <MapComponent key="map" data={data} setData={setData} />,
    <SurpriseTour key="surprise" data={data} setData={setData} />,
  ];

  const onFinish = async (customer) => {
    const requestTypes = {
      1: "places",
      2: "map",
      3: "interests",
    };

    const requestType = requestTypes[active];

    // Validate selected request type.
    if (active === 1 && !data.requested_places?.trim()) {
      message.warning("Please describe the places you would like to visit.");
      return;
    }

    if (active === 2 && !data.map_locations?.length) {
      message.warning("Please select at least one location on the map.");
      return;
    }

    if (active === 3 && !data.interests?.trim()) {
      message.warning("Please describe your interests.");
      return;
    }

    const payload = {
      activity_id: id,
      request_type: requestType,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      passengers: customer.passengers,
      date: customer.date.format("YYYY-MM-DD"),
      time: customer.time,

      ...(active === 1 && {
        requested_places: data.requested_places,
      }),

      ...(active === 2 && {
        map_locations: data.map_locations,
      }),

      ...(active === 3 && {
        interests: data.interests,
      }),
    };

    try {
      setSubmitting(true);

      await dispatch(createTourReservation(payload));

      message.success("Custom tour request submitted successfully!");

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
      title="Create your custom tour"
      open={open}
      onCancel={() => props.setOpenModal(false)}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      width={1000}
      destroyOnHidden
    >
      <p>
        Explore Madeira your way. Tell us where you want to go, choose places on
        the map, or let us surprise you with a personalized route.
      </p>

      <CustomerForm>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            passengers: 4,
          }}
        >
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
              <Input />
            </Form.Item>

            <Form.Item
              label={text.form.email}
              name="email"
              rules={[
                { required: true, message: "Please enter your email." },
                { type: "email", message: "Please enter a valid email." },
              ]}
            >
              <Input />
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
                  message: "Please select the passenger range.",
                },
              ]}
            >
              <Select
                options={[
                  { label: "1–4", value: 4 },
                  { label: "5–8", value: 8 },
                  { label: "8+", value: 9 },
                ]}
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
                options={timeOptions}
                style={{ width: "100%" }}
                placeholder={text.form.time}
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
          </div>
        </Form>
      </CustomerForm>

      <CategoryPicker>
        <div
          onClick={() => setActive(1)}
          className={`category ${active === 1 ? "active" : ""}`}
        >
          <img src="/icons/edit.svg" alt="" />
          <h3>Write your own tour</h3>
          <p>Tell us places you'd like to visit in Madeira</p>
        </div>

        <div
          onClick={() => setActive(2)}
          className={`category ${active === 2 ? "active" : ""}`}
        >
          <img src="/icons/pin.svg" alt="" />
          <h3>Pick on the Map</h3>
          <p>Place pins on the map to build your ideal route</p>
        </div>

        <div
          onClick={() => setActive(3)}
          className={`category ${active === 3 ? "active" : ""}`}
        >
          <img src="/icons/surprise.svg" alt="" />
          <h3>Surprise Us</h3>
          <p>We will contact you to learn what you're looking for</p>
        </div>
      </CategoryPicker>

      <FormContainer>{forms[active - 1]}</FormContainer>
    </Modal>
  );
}

export default CustomTourModal;
