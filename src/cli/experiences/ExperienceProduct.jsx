import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { colors, SectionContainer } from "../../styles";
import styled from "styled-components";
import PhoneInput from "antd-phone-input";
import ServiceHeader from "../common/ServiceHeader";
import {
  Button,
  Row,
  Col,
  Form,
  Input,
  message,
  Select,
  DatePicker,
  Tooltip,
} from "antd";
import CallToAction from "../common/CallToAction";
import { useDispatch, useSelector } from "react-redux";
import { text as en } from "../../assets/en/experience";
import { text as pt } from "../../assets/pt/experience";
import { createExperienceReservation } from "../../redux/redux-modules/reservation/actions";
import { fetchExperience } from "../../redux/redux-modules/experience/actions";
import dayjs from "dayjs";

const translations = { en, pt };

const Container = styled(SectionContainer)`
  position: relative;
  display: flex;
  justify-content: space-between;
  gap: 80px;

  .right-side {
    width: 40%;

    .form-container {
      background-color: ${colors.lightPrimary};
      padding: 30px;
      box-sizing: border-box;
      border-radius: 20px;

      button {
        background-color: transparent;
        border: 0px;
        box-shadow: 0px;
        cursor: pointer;
      }

      .price-summary {
        background-color: #f7f8fa;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 20px;

        h4 {
          margin: 0 0 15px 0;
          font-size: 16px;
        }

        .price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          color: #666;
          margin-bottom: 10px;
        }

        .price-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #ddd;
          margin-top: 15px;
          padding-top: 15px;
          font-weight: bold;

          strong {
            color: ${colors.primary};
            font-size: 28px;
          }
        }
      }

      .availability-notice {
        background-color: #fff7e6;
        border: 1px solid #ffd591;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 20px;
        color: #874d00;
        font-size: 14px;
      }
    }
  }

  .info-container {
    width: 60%;

    h3 {
      font-size: clamp(18px, 2vw, 28px);
    }

    p,
    li {
      font-size: clamp(16px, 2vw, 18px);
    }

    .map {
      max-height: 500px;
      width: 100%;
      margin-top: 50px;
      border-radius: 20px;
    }
  }

  @media (max-width: 900px) {
    flex-direction: column;
    gap: 40px;

    .right-side,
    .info-container {
      width: 100%;
    }
  }
`;

function ExperienceProduct() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const experience = useSelector((state) => state.experience.current);
  const language = useSelector((state) => state.application.language);

  const [form] = Form.useForm();

  const passengers = Form.useWatch("passengers", form);

  const text = translations[language] ?? translations.en;

  // Passenger values represent booking categories, not exact passenger counts.
  const applicablePrice =
    passengers === 9
      ? null
      : experience?.prices?.find(
          (price) =>
            passengers >= price.min_passengers &&
            passengers <= price.max_passengers,
        );

  // Prices are total booking prices, not prices per passenger.
  const totalPrice = Number(applicablePrice?.price ?? 0);

  useEffect(() => {
    dispatch(fetchExperience(id));
  }, [id, dispatch]);

  useEffect(() => {
    if (experience?.id) {
      form.setFieldsValue({
        time: experience.start_time
          ? experience.start_time.slice(0, 5)
          : undefined,
      });
    }
  }, [experience, form]);

  const disabledDate = (current) => {
    if (!current) return false;

    // Disable today and every date before today.
    return !current.isAfter(dayjs(), "day");
  };

  const onFinish = async (values) => {
    const data = {
      ...values,
      activity_id: experience.activity_id,
      date: values.date.format("YYYY-MM-DD"),
      time: experience.start_time
        ? experience.start_time.slice(0, 5)
        : values.time,
    };

    try {
      await dispatch(createExperienceReservation(data));

      message.success("Reservation created successfully!");
      form.resetFields();

      // TODO: Redirect to payment page.
    } catch (error) {
      message.error(
        error?.message || "Something went wrong. Please try again.",
      );
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log("Failed:", errorInfo);
  };

  const timeOptions = Array.from({ length: 33 }, (_, i) => {
    const totalMinutes = 8 * 60 + i * 15;
    const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const minutes = String(totalMinutes % 60).padStart(2, "0");
    const time = `${hours}:${minutes}`;

    return { label: time, value: time };
  });

  return (
    <div>
      <ServiceHeader
        images={[
          experience?.big_image ? experience.big_image : experience?.image,
        ]}
      />

      <Container>
        {experience?.id && (
          <div className="info-container">
            <div>
              <h2>{experience.name}</h2>

              {experience.base_price != null && (
                <span>from {experience.base_price}€</span>
              )}

              <h3>{text.details.titles[0]}</h3>

              {text.details[id].content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              <h3>{text.details.titles[1]}</h3>

              <ul>
                {text.details[id].info.points.map((point, index) => (
                  <li key={index}>
                    <span>{point}</span>
                    {text.details[id].info.stats[index]}
                  </li>
                ))}
              </ul>

              {experience.map_image && (
                <img
                  className="map"
                  src={experience.map_image}
                  alt="Experience map"
                />
              )}
            </div>
          </div>
        )}

        <div className="right-side">
          <div className="form-container">
            <h3>{text.form.title}</h3>
            <p>{text.form.subtitle}</p>

            <Form
              form={form}
              onFinish={onFinish}
              onFinishFailed={onFinishFailed}
              initialValues={{
                phone: { prefix: "351" },
              }}
              variant="outlined"
              layout="vertical"
            >
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item
                    name="name"
                    rules={[
                      {
                        required: true,
                        message: "Please input your name!",
                      },
                    ]}
                  >
                    <Input size="large" placeholder={text.form.name} />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    name="email"
                    rules={[
                      {
                        required: true,
                        message: "Please input your email!",
                      },
                    ]}
                  >
                    <Input
                      size="large"
                      type="email"
                      placeholder={text.form.email}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    name="phone"
                    rules={[
                      {
                        required: true,
                        message: "Please input your phone number!",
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
                </Col>

                <Col span={24}>
                  <Form.Item
                    name="pickup"
                    rules={[
                      {
                        required: true,
                        message: "Please input your pickup address!",
                      },
                    ]}
                  >
                    <Input size="large" placeholder={text.form.address} />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    name="child_seats"
                    rules={[
                      {
                        required: true,
                        message: "Please inform us if you require child seats.",
                      },
                    ]}
                  >
                    <Select
                      placeholder={text.form.child_seats}
                      size="large"
                      options={[
                        { label: "Not required", value: 0 },
                        { label: 1, value: 1 },
                        { label: 2, value: 2 },
                        { label: 3, value: 3 },
                        { label: 4, value: 4 },
                      ]}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    name="passengers"
                    rules={[
                      {
                        required: true,
                        message: "Please select the number of passengers!",
                      },
                    ]}
                  >
                    <Select
                      placeholder={text.form.passengers}
                      size="large"
                      options={[
                        { label: "1–4", value: 4 },
                        { label: "5–8", value: 8 },
                        { label: "8+", value: 9 },
                      ]}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    name="date"
                    rules={[
                      {
                        required: true,
                        message: "Please select a date!",
                      },
                    ]}
                  >
                    <DatePicker
                      size="large"
                      placeholder={text.form.date}
                      style={{ width: "100%" }}
                      disabledDate={disabledDate}
                      format="DD/MM/YYYY"
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    name="time"
                    rules={[
                      {
                        required: true,
                        message: "Please select a time!",
                      },
                    ]}
                  >
                    {experience?.start_time ? (
                      <Input
                        size="large"
                        value={experience.start_time.slice(0, 5)}
                        readOnly
                      />
                    ) : (
                      <Select
                        size="large"
                        placeholder={text.form.time}
                        options={timeOptions}
                        style={{ width: "100%" }}
                      />
                    )}
                  </Form.Item>
                </Col>
              </Row>

              {applicablePrice && (
                <div className="price-summary">
                  <h4>Price Summary</h4>

                  <div className="price-total">
                    <span>Total booking price</span>
                    <strong>{totalPrice.toFixed(2)} €</strong>
                  </div>
                </div>
              )}

              {passengers === 9 && (
                <div className="availability-notice">
                  <strong>Availability confirmation required</strong>
                  <p>
                    Bookings for more than 8 passengers are subject to
                    availability. Please submit your request and we will confirm
                    availability and pricing with you.
                  </p>
                </div>
              )}

              <Row justify="end">
                <Form.Item>
                  <button htmlType="submit">
                    <img
                      className="arrow"
                      src="/icons/primary_arrow.svg"
                      alt="Submit reservation"
                    />
                  </button>
                </Form.Item>
              </Row>
            </Form>
          </div>

          <CallToAction
            title="Do you need any help?"
            text={<a href="mailto:jrubenf98@gmail.com">jrubenf98@gmail.com</a>}
            callToAction={<p>(351) 0000000</p>}
          />
        </div>
      </Container>
    </div>
  );
}

export default ExperienceProduct;
