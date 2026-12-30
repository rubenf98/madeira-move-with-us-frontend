import React, { useState, useEffect } from "react";
import ServiceHeader from "../common/ServiceHeader";
import { colors, SectionContainer } from "../../styles";
import styled from "styled-components";
import Faq from "../common/Faq";
import Reviews from "../homepage/Reviews";
import CustomTourModal from "./CustomTourModal";
import { useDispatch, useSelector } from "react-redux";
import { fetchTours } from "../../redux/redux-modules/tour/actions";
import { Link } from "react-router-dom";

const ToursContainer = styled.section`
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 50px;
  margin-top: 50px;

  .transfer-container {
    width: calc(33% - 29px);
    align-items: stretch;
    /* flex: 1; */
    display: flex;
    flex-direction: column;

    .main-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
      border-top-left-radius: 20px;
      border-top-right-radius: 20px;
    }

    .content {
      flex: 1;
      padding: 20px;
      box-sizing: border-box;
      background-color: white;
      box-shadow: 0px 16px 32px 0px rgba(0, 0, 0, 0.3);
      border-bottom-left-radius: 20px;
      border-bottom-right-radius: 20px;

      h4 {
        font-size: clamp(18px, 2vw, 28px);
        margin: 10px 0px;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: auto;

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

function Tours() {
  const [openModal, setOpenModal] = useState(false);
  const [customTourId, setCustomTourId] = useState(undefined);
  const dispatch = useDispatch();
  const tours = useSelector((state) => state.tour.data);

  useEffect(() => {
    dispatch(fetchTours());
  }, [dispatch]);

  const handleCustomTour = (id) => {
    setCustomTourId(id);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCustomTourId(undefined);
  };

  return (
    <div>
      <ServiceHeader
        images={[
          "/header/quinta_lorde.jpg",
          "/header/sao_vicente.jpg",
          "/header/coastline.jpg",
          "/header/sao_lourenco.jpg",
        ]}
      />

      <CustomTourModal
        id={customTourId}
        open={openModal}
        setOpenModal={handleCloseModal}
      />

      <SectionContainer style={{ marginTop: "50px" }}>
        <h2>Discover Madeira at your own rythim</h2>
        <ToursContainer>
          {tours.map((transfer) => (
            <div className="transfer-container" key={transfer.id}>
              <img
                className="main-image"
                src={transfer.image}
                alt={transfer.name}
              />
              <div className="content">
                <h4>{transfer.name}</h4>
                <p>{transfer.description}</p>
                <div className="footer">
                  {!transfer.is_custom && (
                    <div className="price">
                      <span>from</span>
                      {transfer.base_price}€
                    </div>
                  )}
                  <div></div>
                  {transfer.is_custom ? (
                    <button
                      onClick={() => handleCustomTour(transfer.activity_id)}
                    >
                      <img
                        className="arrow"
                        src="/icons/primary_arrow.svg"
                        alt="arrow"
                      />
                    </button>
                  ) : (
                    <Link to={"/services/tours/" + transfer.id}>
                      <button>
                        <img
                          className="arrow"
                          src="/icons/primary_arrow.svg"
                          alt="arrow"
                        />
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </ToursContainer>

        <Reviews />
        <Faq />
      </SectionContainer>
    </div>
  );
}

export default Tours;
