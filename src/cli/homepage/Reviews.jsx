import React, { useRef } from "react";
import { SectionContainer } from "../../styles";
import styled from "styled-components";
import { Carousel } from "antd";

const ReviewsContainer = styled(Carousel)`
  max-width: 1700px;
  width: 100%;
  margin: 0 auto;

  .slick-slide {
    padding: 0 15px;
    box-sizing: border-box;
  }

  .review {
    width: 100%;
    background-color: #f6efe6;
    padding: 20px;
    box-sizing: border-box;
    border-radius: 15px;

    .header {
      display: flex;
      align-items: center;
      gap: 15px;

      img {
        width: 50px;
        height: 50px;
        object-fit: cover;
        border-radius: 50%;
      }
    }
  }
`;

const data = [
  {
    image: "/reviews/review1.png",
    name: "Amanda Vincent",
    comment:
      "Had the best adventures with Luis as our chauffeur around his beautiful island. answered lots of questions and gave us advice on what to do, giving us time to explore with no pressure. Really made our holiday and would highly recommend him",
    rating: 5,
  },
  {
    image: "/reviews/review2.png",
    name: "Ray Skelly",
    comment:
      "A big shout out to our amazing taxi driver Luis. If you’re visiting the beautiful Island of Madeira and would like a great day out call Luis. He drove us around the Island showing us all the many places of interest, sharing his local knowledge and the interesting history of Madeira. His English was fantastic and he was able to answer our many questions. A genuinely lovely young man with a great sense of humour.  Made our holiday!! Ray & Pam ( Isle of Man)",
    rating: 5,
  },
  {
    image: "/reviews/review3.png",
    name: "Anna Aumeistere",
    comment:
      "Our group of 5 had a great experience with this taxi service, especially with Diogo. We needed a bigger car for our group and that was not a problem. There was always something available, even of a short notice. We weren't confident enough to rent a car because of how steep and narrow the streets on Madeira can be. We were really glad we weren't the ones driving :D",

    rating: 5,
  },
  {
    image: "/reviews/review4.jpg",
    name: "Juliana Chabo",
    comment:
      "Diogo was at my family's disposal. We were a group of 6 people and he took us to the best places in Madeira. Professional, punctual, friendly and very polite. 5 stars. I recommend him to anyone who wants to have an incredible experience like ours.",

    rating: 5,
  },
];

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 50px;

  .arrows {
    display: flex;
    gap: 15px;

    button {
      color: white;
      background: transparent;
      border: 1px solid black;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      cursor: pointer;
      font-size: 40px;
      background-color: #9ddbb6;
      border: 0px;

      &:hover {
        background: #79ba93;
        color: white;
      }
    }
  }
`;

function Reviews() {
  const carouselRef = useRef(null);

  return (
    <SectionContainer>
      <Header>
        <h2>Real Stories from Happy Travelers</h2>

        <div className="arrows">
          <button
            type="button"
            onClick={() => carouselRef.current?.prev()}
            aria-label="Previous review"
          >
            ←
          </button>

          <button
            type="button"
            onClick={() => carouselRef.current?.next()}
            aria-label="Next review"
          >
            →
          </button>
        </div>
      </Header>

      <ReviewsContainer
        ref={carouselRef}
        infinite
        slidesToShow={3}
        slidesToScroll={1}
        dots={false}
        responsive={[
          {
            breakpoint: 1024,
            settings: { slidesToShow: 2 },
          },
          {
            breakpoint: 768,
            settings: { slidesToShow: 1 },
          },
        ]}
      >
        {data.map((review, index) => (
          <div key={index}>
            <div className="review">
              <div className="header">
                <img src={review.image} alt="" />
                <h3>{review.name}</h3>
              </div>

              <p>{review.comment}</p>
              <p>★★★★★</p>
            </div>
          </div>
        ))}
      </ReviewsContainer>
    </SectionContainer>
  );
}

export default Reviews;
