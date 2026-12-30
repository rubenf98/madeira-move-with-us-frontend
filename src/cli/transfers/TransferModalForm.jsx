import React, { useEffect, useState } from "react";
import styled from "styled-components";
import PhoneInput from "antd-phone-input";
import { colors, PrimaryButton } from "../../styles";
import {
  Modal,
  Row,
  Col,
  Form,
  Input,
  Select,
  message,
  DatePicker,
  Radio,
  Checkbox,
  Divider,
} from "antd";
import { createTransferReservation } from "../../redux/redux-modules/reservation/actions";
import { useDispatch } from "react-redux";

const passengersDictionary = {
  4: "1-4",
  8: "5-8",
  9: "+8",
};

const { TextArea } = Input;

const FormContainer = styled.section`
  padding: 0;

  .form-section {
    margin-bottom: 28px;
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;

    .section-number {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border-radius: 10px;
      background-color: ${colors.lightPrimary};
      color: ${colors.primary};
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 700;
    }

    h4 {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
    }

    p {
      margin: 3px 0 0;
      color: #888;
      font-size: 13px;
    }
  }

  .ant-form-item {
    margin-bottom: 20px;
  }

  .ant-form-item-label > label {
    font-weight: 500;
    font-size: 13px;
  }

  .ant-input,
  .ant-input-number,
  .ant-picker {
    border-radius: 8px;
  }

  .ant-radio-group {
    display: flex;
    width: 100%;

    .ant-radio-button-wrapper {
      flex: 1;
      text-align: center;
    }
  }

  .ant-input-disabled {
    background-color: ${colors.lightPrimary};
    color: ${colors.primary};
    font-weight: 500;
    border-color: transparent;
  }

  .return-container {
    background-color: #f7f8fa;
    border: 1px solid #e8e8e8;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 24px;
  }

  .return-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;

    h4 {
      margin: 0;
      font-size: 15px;
    }

    p {
      margin: 5px 0 0;
      font-size: 13px;
      color: #777;
    }

    .ant-form-item {
      margin: 0;
    }
  }

  .return-fields {
    border-top: 1px solid #ddd;
    margin-top: 20px;
    padding-top: 20px;
  }

  .booking-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 20px;
    border-top: 1px solid #eee;
    padding-top: 24px;
  }

  .booking-note {
    font-size: 12px;
    color: #888;
    max-width: 300px;
    line-height: 1.5;
  }

  .availability-notice {
    background: #fff8e6;
    border: 1px solid #ffe2a8;
    border-radius: 8px;
    padding: 12px 14px;
    margin-top: 12px;
    color: #8a5a00;
    font-size: 13px;
    line-height: 1.5;
  }

  @media (max-width: 600px) {
    .booking-footer {
      flex-direction: column;
      align-items: stretch;
    }
  }
`;

const BookingModal = styled(Modal)`
  .ant-modal-container {
    padding: 32px;
    border-radius: 24px;
  }

  .ant-modal-header {
    margin-bottom: 24px;
  }

  .ant-modal-title {
    font-size: 26px;
    font-weight: 700;
  }

  .modal-description {
    font-size: 14px;
    color: #777;
    line-height: 1.6;
    margin: 5px 0 0;
    font-weight: 400;
  }

  .price-summary {
    background-color: ${colors.lightPrimary};
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;

    h4 {
      margin: 0 0 20px;
      font-size: 17px;
      font-weight: 600;
    }

    .price-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 15px;
      margin-bottom: 16px;
      font-size: 14px;

      strong {
        font-weight: 600;
      }
    }

    small {
      display: block;
      font-size: 12px;
      font-weight: 400;
      color: #777;
      margin-top: 4px;
    }

    .price-total {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid rgba(0, 0, 0, 0.1);
      padding-top: 20px;
      margin-top: 20px;

      span {
        font-size: 16px;
        font-weight: 600;
      }

      strong {
        color: ${colors.primary};
        font-size: 30px;
        font-weight: 700;
      }
    }

    .price-unavailable {
      color: #777;
      font-size: 14px;
      margin: 0;
      line-height: 1.6;
    }
  }

  @media (max-width: 600px) {
    .ant-modal-container {
      padding: 20px;
    }

    .ant-modal-title {
      font-size: 22px;
    }
  }
`;

function TransferModalForm(props) {
  const { current } = props;
  const dispatch = useDispatch();
  const [form] = Form.useForm();

  const isAirport = current?.type === "airport";
  const isTour = current?.type === "tour";

  const [direction, setDirection] = useState("from_airport");

  const hasReturn = Form.useWatch("has_return", form);
  const transferDate = Form.useWatch("date", form);
  const passengers = Form.useWatch("passengers", form);
  const transferTime = Form.useWatch("time", form);
  const returnTime = Form.useWatch("return_time", form);

  const isOverEightPassengers = passengers === 9;

  const AIRPORT_ADDRESS = "Madeira Airport (FNC)";

  useEffect(() => {
    if (isTour) {
      form.setFieldsValue({
        destination: current.name,
      });
    }

    if (isAirport) {
      form.setFieldsValue({
        pickup: direction === "from_airport" ? AIRPORT_ADDRESS : "",
        destination: direction === "to_airport" ? AIRPORT_ADDRESS : "",
      });
    }
  }, [direction, isAirport, form, isTour, current]);

  const onFinish = async (values) => {
    const data = {
      ...values,
      passengers: values.passengers,
      return_pickup: values.has_return ? values.destination : null,
      return_destination: values.has_return ? values.pickup : null,
      activity_id: current.activity_id,
    };

    try {
      await dispatch(createTransferReservation(data));

      message.success(
        values.passengers === 9
          ? "Your request has been submitted. We will contact you to confirm availability."
          : "Reservation created successfully!",
      );

      form.resetFields();
      setDirection("from_airport");
      props.setOpenModal({ id: null });
    } catch (error) {
      message.error(
        error?.message || "Something went wrong. Please try again.",
      );
    }
  };

  const onFinishFailed = (errorInfo) => {
    console.log("Failed:", errorInfo);
  };

  const timeOptions = Array.from({ length: 96 }, (_, i) => {
    const hours = String(Math.floor(i / 4)).padStart(2, "0");
    const minutes = String((i % 4) * 15).padStart(2, "0");
    const time = `${hours}:${minutes}`;

    return { label: time, value: time };
  });

  const getTransferPrice = (prices, passengers, time) => {
    if (!prices?.length || !passengers || !time) return null;

    const selectedTime = time.slice(0, 5);

    const price = prices.find((item) => {
      const matchesPassengers =
        passengers >= item.min_passengers && passengers <= item.max_passengers;

      if (!matchesPassengers) return false;

      if (!item.start_time && !item.end_time) return true;

      const startTime = item.start_time.slice(0, 5);
      const endTime = item.end_time.slice(0, 5);

      if (startTime <= endTime) {
        return selectedTime >= startTime && selectedTime <= endTime;
      }

      return selectedTime >= startTime || selectedTime <= endTime;
    });

    return price ? Number(price.price) : null;
  };

  const outboundPrice = isOverEightPassengers
    ? null
    : getTransferPrice(current?.prices, passengers, transferTime);

  const returnPrice = hasReturn
    ? isOverEightPassengers
      ? null
      : getTransferPrice(current?.prices, passengers, returnTime)
    : 0;

  const totalPrice =
    outboundPrice !== null && returnPrice !== null
      ? outboundPrice + returnPrice
      : null;

  const canSubmit = isOverEightPassengers || totalPrice !== null;

  return (
    <BookingModal
      centered
      title={
        <div>
          {isAirport ? "Book Your Airport Transfer" : "Book Your Transfer"}

          <p className="modal-description">
            {current?.name} — Comfortable and reliable private transportation
            across Madeira.
          </p>
        </div>
      }
      open={current?.id}
      onCancel={() => {
        form.resetFields();
        setDirection("from_airport");
        props.setOpenModal({ id: null });
      }}
      footer={null}
      width={800}
    >
      <FormContainer>
        <Form
          form={form}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          initialValues={{
            phone: { prefix: "351" },
            time: "09:00",
            return_time: "09:00",
            direction: "from_airport",
            has_return: false,
            child_seats: 0,
          }}
          variant="outlined"
          layout="vertical"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Name"
                name="name"
                rules={[{ required: true, message: "Please input your name!" }]}
              >
                <Input />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Please input your email!" },
                ]}
              >
                <Input type="email" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[
                  {
                    required: true,
                    message: "Please input your phone number!",
                  },
                ]}
              >
                <PhoneInput distinct={false} enableSearch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Number Of Passengers"
                name="passengers"
                rules={[
                  {
                    required: true,
                    message: "Please select the number of passengers!",
                  },
                ]}
              >
                <Select
                  style={{ width: "100%" }}
                  options={[
                    { label: "1-4", value: 4 },
                    { label: "5-8", value: 8 },
                    { label: "+8 (subject to availability)", value: 9 },
                  ]}
                />
              </Form.Item>
            </Col>

            {isAirport && (
              <Col span={24}>
                <Form.Item label="Transfer Direction" name="direction">
                  <Radio.Group
                    onChange={(e) => setDirection(e.target.value)}
                    optionType="button"
                    buttonStyle="solid"
                    options={[
                      { label: "From Airport", value: "from_airport" },
                      { label: "To Airport", value: "to_airport" },
                    ]}
                  />
                </Form.Item>
              </Col>
            )}

            <Col span={24}>
              <Form.Item name="has_return" valuePropName="checked">
                <Checkbox>Add a return transfer</Checkbox>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Pickup Address"
                name="pickup"
                rules={[
                  {
                    required: true,
                    message: "Please input your pickup address!",
                  },
                ]}
              >
                <Input
                  placeholder="Enter pickup address"
                  readOnly={isAirport && direction === "from_airport"}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Destination Address"
                name="destination"
                rules={[
                  {
                    required: true,
                    message: "Please input your destination address!",
                  },
                ]}
              >
                <Input
                  placeholder="Enter destination address"
                  readOnly={isAirport ? direction === "to_airport" : isTour}
                />
              </Form.Item>
            </Col>

            {isAirport && (
              <Col span={12}>
                <Form.Item label="Flight Number" name="flight_number">
                  <Input placeholder="Enter your flight number" />
                </Form.Item>
              </Col>
            )}

            {isAirport && (
              <Col span={12}>
                <Form.Item label="Child Seats" name="child_seats">
                  <Select
                    options={[
                      { label: "Not required", value: 0 },
                      { label: 1, value: 1 },
                      { label: 2, value: 2 },
                      { label: 3, value: 3 },
                      { label: 4, value: 4 },
                      { label: 5, value: 5 },
                      { label: 6, value: 6 },
                      { label: 7, value: 7 },
                    ]}
                    style={{ width: "100%" }}
                  />
                </Form.Item>
              </Col>
            )}

            <Col span={12}>
              <Form.Item
                label="Transfer Date"
                name="date"
                rules={[
                  {
                    required: true,
                    message: "Please select your transfer date!",
                  },
                ]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Transfer Time"
                name="time"
                rules={[
                  {
                    required: true,
                    message: "Please select your transfer time!",
                  },
                ]}
              >
                <Select options={timeOptions} style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            {hasReturn && (
              <>
                <Col span={24}>
                  <Divider orientation="left">Return Transfer</Divider>
                </Col>

                {isAirport && (
                  <Col span={12}>
                    <Form.Item
                      label="Return Date"
                      name="return_date"
                      preserve={false}
                      rules={[
                        {
                          required: true,
                          message: "Please select your return date!",
                        },
                      ]}
                    >
                      <DatePicker
                        style={{ width: "100%" }}
                        disabledDate={(date) =>
                          transferDate && date.isBefore(transferDate, "day")
                        }
                      />
                    </Form.Item>
                  </Col>
                )}

                <Col span={12}>
                  <Form.Item
                    label="Return Time"
                    name="return_time"
                    preserve={false}
                    rules={[
                      {
                        required: true,
                        message: "Please select your return time!",
                      },
                    ]}
                  >
                    <Select
                      options={timeOptions}
                      style={{ width: "100%" }}
                      placeholder="Select return time"
                    />
                  </Form.Item>
                </Col>

                {isAirport && (
                  <Col span={24}>
                    <Form.Item
                      label="Return Flight Number"
                      name="return_flight_number"
                      preserve={false}
                    >
                      <Input placeholder="Enter your return flight number" />
                    </Form.Item>
                  </Col>
                )}
              </>
            )}
          </Row>

          <div className="price-summary">
            <h4>Booking Summary</h4>

            {isOverEightPassengers ? (
              <>
                <div className="price-row">
                  <span>Passengers</span>
                  <strong>More than 8</strong>
                </div>

                <p className="price-unavailable">
                  This request is subject to availability. No price is displayed
                  at this stage. We will contact you to confirm availability and
                  provide a quotation.
                </p>
              </>
            ) : totalPrice !== null ? (
              <>
                <div className="price-row">
                  <span>Passengers</span>
                  <span>{passengersDictionary[passengers]}</span>
                </div>

                <div className="price-row">
                  <div>
                    <span>Outbound transfer</span>
                    <small>{transferTime}</small>
                  </div>

                  <strong>{outboundPrice.toFixed(2)} €</strong>
                </div>

                {hasReturn && (
                  <div className="price-row">
                    <div>
                      <span>Return transfer</span>
                      <small>{returnTime}</small>
                    </div>

                    <strong>{returnPrice.toFixed(2)} €</strong>
                  </div>
                )}

                <div className="price-total">
                  <div>
                    <span>Total Price</span>
                    <small>
                      {hasReturn ? "Round trip" : "One-way transfer"}
                    </small>
                  </div>

                  <strong>{totalPrice.toFixed(2)} €</strong>
                </div>
              </>
            ) : (
              <p className="price-unavailable">
                {passengers
                  ? "Pricing is unavailable for the selected time."
                  : "Select your passengers and transfer time to calculate your price."}
              </p>
            )}
          </div>

          {isOverEightPassengers && (
            <Col span={24}>
              <div className="availability-notice">
                <strong>Subject to availability.</strong> Transfers for more
                than 8 passengers require availability confirmation. We will
                contact you to confirm whether we can accommodate your group and
                provide the applicable price.
              </div>
            </Col>
          )}

          <div className="booking-footer">
            <PrimaryButton type="submit" disabled={!canSubmit}>
              <span>
                {isOverEightPassengers
                  ? "Request Availability"
                  : "Confirm Booking"}
              </span>
            </PrimaryButton>
          </div>
        </Form>
      </FormContainer>
    </BookingModal>
  );
}

export default TransferModalForm;
