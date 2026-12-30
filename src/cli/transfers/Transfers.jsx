import React, { useEffect, useState } from "react";
import ServiceHeader from "../common/ServiceHeader";
import { colors, SectionContainer } from "../../styles";
import styled from "styled-components";
import TransferForm from "./TransferForm";
import Faq from "../common/Faq";
import { useDispatch, useSelector } from "react-redux";
import { fetchTransfers } from "../../redux/redux-modules/transfer/actions";
import TransferModalForm from "./TransferModalForm";
import { createTransferReservation } from "../../redux/redux-modules/reservation/actions";

const CustomTransferContainer = styled.section`
  display: flex;
  justify-content: space-between;
  gap: 100px;
  flex-wrap: wrap;
  margin-top: 100px;

  .transfer-container {
    width: calc(50% - 50px);

    .main-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
      border-top-left-radius: 20px;
      border-top-right-radius: 20px;
    }

    .content {
      padding: 20px;
      box-sizing: border-box;
      background-color: white;
      box-shadow: 0px 16px 32px 0px rgba(0, 0, 0, 0.3);
      border-bottom-left-radius: 20px;
      border-bottom-right-radius: 20px;

      h4 {
        font-size: clamp(18px, 3vw, 28px);
        margin: 5px 0px;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .price {
          gap: 5px;
          display: flex;
          align-items: flex-end;
          color: ${colors.primary};
          font-size: 26px;
          font-weight: bold;
          span {
            font-weight: 300;
            color: black;
            font-size: 14px;
            margin-bottom: 2px;
          }
        }

        button {
          background-color: transparent;
          border: 0px;
          cursor: pointer;
        }
      }
    }
  }
`;
const AirportTransferContainer = styled.section`
  margin: 150px auto;
  .transfer-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 50px;
    width: 100%;
    margin: 50px 0px;

    .main-image {
      width: 40%;
      object-fit: cover;
      border-radius: 20px;
    }

    .content {
      width: 60%;

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        h4 {
          font-size: clamp(20px, 3vw, 28px);
          margin: 0px;
        }

        img {
          width: 25px;
        }

        .flex {
          gap: 20px;
          display: flex;
          flex-wrap: nowrap;
        }

        .price {
          gap: 5px;
          display: flex;
          align-items: flex-end;
          color: ${colors.primary};
          font-size: 26px;
          font-weight: bold;
          span {
            font-weight: 300;
            color: black;
            font-size: 14px;
            margin-bottom: 2px;
          }
        }
      }

      p {
        margin: 30px 0px;
      }

      button {
        background-color: transparent;
        border: 0px;
        cursor: pointer;
      }
    }
  }
`;

function Transfers() {
  const dispatch = useDispatch();
  const transfers = useSelector((state) => state.transfer.data);
  const [openModal, setOpenModal] = useState({ id: null });
  const customTransferId = transfers?.find(
    (transfer) => transfer.is_custom === true,
  )?.activity_id;

  useEffect(() => {
    dispatch(fetchTransfers());
  }, [dispatch]);

  return (
    <div>
      <TransferModalForm setOpenModal={setOpenModal} current={openModal} />
      <ServiceHeader
        images={[
          "/header/quinta_lorde.jpg",
          "/header/sao_vicente.jpg",
          "/header/coastline.jpg",
          "/header/sao_lourenco.jpg",
        ]}
      />

      <SectionContainer style={{ marginTop: "50px" }}>
        <AirportTransferContainer>
          <h2>Airport Transfers for every occasion</h2>
          {transfers
            .filter((transfer) => transfer.type === "airport")
            .map((transfer) => (
              <div className="transfer-container" id={transfer.id}>
                <img
                  className="main-image"
                  src={transfer.image}
                  alt={transfer.name}
                />
                <div className="content">
                  <div className="header">
                    <div className="flex">
                      <h4>{transfer.name}</h4>
                      <img src="/icons/switch.svg" alt="switch" />
                    </div>
                    <div className="price">
                      <span>from</span>
                      {transfer.base_price}€
                    </div>
                  </div>
                  <p>{transfer.description}</p>
                  <button onClick={() => setOpenModal(transfer)}>
                    <img
                      className="arrow"
                      src="/icons/primary_arrow.svg"
                      alt="arrow"
                    />
                  </button>
                </div>
              </div>
            ))}
        </AirportTransferContainer>

        <h2>Transfers with Incomparable flexibility</h2>
        <CustomTransferContainer>
          {transfers
            .filter((transfer) => transfer.type == "tour")
            .map((transfer) => (
              <div className="transfer-container" id={transfer.id}>
                <img
                  className="main-image"
                  src={transfer.image}
                  alt={transfer.name}
                />
                <div className="content">
                  <h4>{transfer.name}</h4>
                  <p>{transfer.description}</p>
                  <div className="footer">
                    <div className="price">
                      <span>from</span>
                      {transfer.base_price}€
                    </div>
                    <button onClick={() => setOpenModal(transfer)}>
                      <img
                        className="arrow"
                        src="/icons/primary_arrow.svg"
                        alt="arrow"
                      />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </CustomTransferContainer>

        <TransferForm
          customTransferId={customTransferId}
          onSubmit={(payload) => dispatch(createTransferReservation(payload))}
        />

        <Faq />
      </SectionContainer>
    </div>
  );
}

export default Transfers;
