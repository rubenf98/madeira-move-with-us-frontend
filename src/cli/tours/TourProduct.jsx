import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { colors, SectionContainer } from "../../styles";
import styled from "styled-components";
import PhoneInput from "antd-phone-input";
import dayjs from "dayjs";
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
} from "antd";
import CallToAction from "../common/CallToAction";
import { fetchTour } from "../../redux/redux-modules/tour/actions";
import { useDispatch, useSelector } from "react-redux";
import { text as en } from "../../assets/en/tour";
import { text as pt } from "../../assets/pt/tour";
import { createTourReservation } from "../../redux/redux-modules/reservation/actions";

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
  }

  @media (max-width: 900px) {
    flex-direction: column;
    gap: 30px;

    .right-side,
    .info-container {
      width: 100%;
    }
  }
`;

function TourProduct() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const tour = useSelector((state) => state.tour.current);
  const language = useSelector((state) => state.application.language);
  const [form] = Form.useForm();

  const passengers = Form.useWatch("passengers", form);

  const text = translations[language] ?? translations.en;

  // Values 4 and 8 represent the passenger categories.
  // Value 9 represents bookings with more than 8 passengers.
  const applicablePrice =
    passengers === 4 || passengers === 8
      ? tour?.prices?.find(
          (price) =>
            passengers >= price.min_passengers &&
            passengers <= price.max_passengers,
        )
      : null;

  // Prices are already the total booking price, not a per-passenger price.
  const totalPrice = applicablePrice ? Number(applicablePrice.price) : null;

  const requiresAvailabilityCheck = Number(passengers) === 9;

  useEffect(() => {
    dispatch(fetchTour(id));
  }, [dispatch, id]);

  const onFinish = async (values) => {
    const data = {
      ...values,
      activity_id: tour.activity_id,
    };

    try {
      await dispatch(createTourReservation(data));

      message.success("Reservation request submitted successfully!");
      form.resetFields();

      // TODO: Redirect to payment page when a price is available.
    } catch (error) {
      message.error(
        error?.message || "Something went wrong. Please try again.",
      );
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log("Failed:", errorInfo);
  };

  const timeOptions = (
    tour.is_full_day
      ? ["08:00", "09:00", "10:00"]
      : ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"]
  ).map((time) => ({
    label: time,
    value: time,
  }));

  return (
    <div>
      <ServiceHeader images={[tour.image]} />

      <Container>
        {tour.id && (
          <div className="info-container">
            <div>
              <h2>{tour.name}</h2>

              <span>from {tour.base_price}€ / booking</span>

              <h3>{text.details.titles[0]}</h3>
              <p>{text.details[id].overview}</p>

              <h3>{text.details.titles[1]}</h3>
              <p>{text.details[id].highlights.sentence}</p>

              <ul>
                {text.details[id].highlights.points.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>

              <h3>{text.details.titles[2]}</h3>
              <p>{text.details[id].itinerary}</p>

              <ul>
                {tour.itinerary?.map((place, index) => (
                  <li key={index}>{place}</li>
                ))}
              </ul>

              <h3>{text.details.titles[3]}</h3>
              <p>{text.details.additional_info[0]}</p>

              <ul>
                <li>{text.details.additional_info_points[0]}</li>
                <li>{text.details.additional_info_points[1]}</li>
                <li>{text.details.additional_info_points[2]}</li>
              </ul>

              <p>{text.details.additional_info[1]}</p>
              <p>{text.details.additional_info[2]}</p>
              <p>{text.details.additional_info[3]}</p>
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
                        message: "Please select the number of passengers.",
                      },
                    ]}
                  >
                    <Select
                      placeholder={text.form.passengers}
                      size="large"
                      options={[
                        { label: "1–4", value: 4 },
                        { label: "5–8", value: 8 },
                        { label: "More than 8 passengers", value: 9 },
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
                        message: "Please select a date.",
                      },
                    ]}
                  >
                    <DatePicker
                      disabledDate={(current) => {
                        if (!current) return false;

                        // Disable today and every date before today.
                        return !current.isAfter(dayjs(), "day");
                      }}
                      size="large"
                      placeholder={text.form.date}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    name="time"
                    rules={[
                      {
                        required: true,
                        message: "Please select a time.",
                      },
                    ]}
                  >
                    <Select
                      size="large"
                      placeholder={text.form.time}
                      options={timeOptions}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {applicablePrice && (
                <div className="price-summary">
                  <h4>Price Summary</h4>

                  <div className="price-row">
                    <span>Passenger category</span>
                    <span>{passengers === 4 ? "1–4" : "5–8"} passengers</span>
                  </div>

                  <div className="price-total">
                    <span>Total booking price</span>
                    <strong>{totalPrice.toFixed(2)} €</strong>
                  </div>
                </div>
              )}

              {requiresAvailabilityCheck && (
                <div className="availability-notice">
                  <strong>Availability confirmation required</strong>
                  <p>
                    For groups of more than 8 passengers, availability and
                    pricing must be confirmed by our team. We will contact you
                    after receiving your request.
                  </p>
                </div>
              )}

              <Row justify="end">
                <Form.Item>
                  <Button htmlType="submit" type="text">
                    <img
                      className="arrow"
                      src="/icons/primary_arrow.svg"
                      alt="Submit reservation"
                    />
                  </Button>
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

export default TourProduct;
