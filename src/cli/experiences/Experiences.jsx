import React, { useEffect, useState } from "react";
import ServiceHeader from "../common/ServiceHeader";
import { colors, PrimaryButton, SectionContainer } from "../../styles";
import styled from "styled-components";
import Faq from "../common/Faq";
import Reviews from "../homepage/Reviews";
import { useDispatch, useSelector } from "react-redux";
import { fetchExperiences } from "../../redux/redux-modules/experience/actions";
import { Link } from "react-router-dom";
import CustomExperienceModal from "./CustomExperienceModal";

const ToursContainer = styled.section`
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 50px;
  margin-top: 50px;

  .transfer-container {
    width: calc(33% - 29px);
    align-items: stretch;
    display: flex;
    flex-direction: column;
    box-shadow: 0px 16px 32px 0px rgba(0, 0, 0, 0.3);
    border-radius: 20px;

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
      }
    }
  }

  .custom {
    background-color: #e4f5e8 !important;
  }

  .custom-image {
    object-fit: contain !important;
    background-color: #e4f5e8 !important;
  }
`;

const Button = styled.button`
  background-color: transparent;
  border: 0px;
  cursor: pointer;
`;

function Experiences() {
  const [openModal, setOpenModal] = useState(false);
  const [customId, setCustomId] = useState(undefined);
  const dispatch = useDispatch();
  const experiences = useSelector((state) => state.experience.data);

  useEffect(() => {
    dispatch(fetchExperiences());
  }, [dispatch]);

  const handleCustomExperience = (id) => {
    setCustomId(id);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCustomId(undefined);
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

      <CustomExperienceModal
        id={customId}
        open={openModal}
        setOpenModal={handleCloseModal}
      />

      <SectionContainer style={{ marginTop: "50px" }}>
        <h2>Sunrise and sunset esperiences</h2>
        <ToursContainer>
          {experiences
            .filter((transfer) => transfer.type === "experience")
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
                    <Link to={"/services/experiences/" + transfer.id}>
                      <Button>
                        <img
                          className="arrow"
                          src="/icons/primary_arrow.svg"
                          alt="arrow"
                        />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
        </ToursContainer>

        <h2 style={{ marginTop: "80px" }}>Levada walks</h2>
        <ToursContainer>
          {experiences
            .filter((transfer) => transfer.type === "levada")
            .map((transfer) => (
              <div className="transfer-container" id={transfer.id}>
                <img
                  className={
                    "main-image " + (transfer.is_custom ? "custom-image" : "")
                  }
                  src={transfer.image}
                  alt={transfer.name}
                />
                <div
                  className={"content " + (transfer.is_custom ? "custom" : "")}
                >
                  <h4>{transfer.name}</h4>
                  <p>{transfer.description}</p>
                  <div className="footer">
                    {!transfer.is_custom && (
                      <div className="price">
                        <span>from</span>
                        {transfer.base_price}€
                      </div>
                    )}
                    {transfer.is_custom ? (
                      <>
                        <div></div>
                        <PrimaryButton
                          onClick={() =>
                            handleCustomExperience(transfer.activity_id)
                          }
                        >
                          Request a Quote
                          <img src="/icons/primary_arrow.svg" alt="" />
                        </PrimaryButton>
                      </>
                    ) : (
                      <Link to={"/services/experiences/" + transfer.id}>
                        <Button>
                          <img
                            className="arrow"
                            src="/icons/primary_arrow.svg"
                            alt="arrow"
                          />
                        </Button>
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

export default Experiences;
