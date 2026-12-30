import React, { useState } from "react";
import { Layout, Menu, Button, Typography, Grid } from "antd";
import {
  DashboardOutlined,
  CalendarOutlined,
  StarOutlined,
  CompassOutlined,
  CarOutlined,
  EnvironmentOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";

const { Sider, Header, Content } = Layout;

const DashboardWrapper = styled(Layout)`
  min-height: 100vh;
  background: #f5f7f9;
`;

const Sidebar = styled(Sider)`
  background: #ffffff !important;
  border-right: 1px solid #eee;

  .logo {
    height: 75px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 15px;

    h2 {
      margin: 0;
      color: #333;
      font-size: 19px;
      white-space: nowrap;
    }
  }

  .ant-menu {
    border-inline-end: none !important;
    padding: 10px;
  }

  .ant-menu-item {
    margin-bottom: 8px;
  }

  .ant-menu-item-selected {
    background-color: #e8f5ed !important;
    color: #399b65 !important;
  }
`;

const TopHeader = styled(Header)`
  background: white;
  padding: 0 25px;
  height: 75px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #eee;
`;

const PageContent = styled(Content)`
  padding: 30px;
  overflow-x: hidden;

  @media (max-width: 768px) {
    padding: 20px 15px;
  }
`;

function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const screens = Grid.useBreakpoint();

  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    {
      key: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Overview",
    },
    {
      key: "/dashboard/reservations",
      icon: <CalendarOutlined />,
      label: "Reservations",
    },
    {
      key: "/dashboard/reviews",
      icon: <StarOutlined />,
      label: "Reviews",
    },
    {
      key: "/dashboard/tours",
      icon: <CompassOutlined />,
      label: "Tours",
    },
    {
      key: "/dashboard/transfers",
      icon: <CarOutlined />,
      label: "Transfers",
    },
    {
      key: "/dashboard/experiences",
      icon: <EnvironmentOutlined />,
      label: "Experiences",
    },
  ];

  const selectedKey =
    menuItems.find(
      (item) =>
        item.key !== "/dashboard" && location.pathname.startsWith(item.key),
    )?.key || "/dashboard";

  return (
    <DashboardWrapper>
      <Sidebar
        width={250}
        collapsedWidth={screens.md ? 80 : 0}
        breakpoint="md"
        collapsible
        collapsed={collapsed}
        trigger={null}
      >
        <div className="logo">
          {!collapsed && <h2>Madeira Move With Us</h2>}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sidebar>

      <Layout>
        <TopHeader>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
            />

            <Typography.Title level={4} style={{ margin: 0 }}>
              Dashboard
            </Typography.Title>
          </div>

          <Typography.Text type="secondary">
            Madeira Move With Us
          </Typography.Text>
        </TopHeader>

        <PageContent>
          <Outlet />
        </PageContent>
      </Layout>
    </DashboardWrapper>
  );
}

export default DashboardLayout;
