import React from "react";
import { Outlet } from "react-router";
import Navbar from "./cli/common/Navbar";
import Footer from "./cli/common/Footer";
import { ConfigProvider, Switch } from "antd";
import { colors } from "./styles";

function Layout() {
  return (
    <div>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: colors.primary,
            borderRadius: 8,
          },
          components: {
            Form: {
              labelFontSize: 13,
              itemMarginBottom: 20,
            },
            Radio: {
              buttonSolidCheckedBg: colors.primary,
            },
          },
        }}
      >
        <Navbar />
        <Outlet />
        <Footer />
      </ConfigProvider>
    </div>
  );
}

export default Layout;
