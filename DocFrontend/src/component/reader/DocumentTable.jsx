import { Table, Dropdown, Menu, Popconfirm, message } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

function DocumentTable({ data, setData }) {
  const navigate = useNavigate();

  const handleDelete = async (record) => {
    try {
      const res = await fetch(`http://localhost:5000/api/document/${record.key}`, {
        method: "DELETE",
        credentials: "include"
      });

      const result = await res.json();
      if (res.ok) {
        const newData = data.filter((item) => item.key !== record.key);
        setData(newData);
        message.success("Document deleted successfully");
      } else {
        message.error(result.message || "Delete failed");
      }

    } catch (error) {
      console.log(error);
      message.error("Server error");
    }
  };

  const handleMenuClick = (key, record) => {
    if (key === "1") {
      navigate(`/documents/${record.key}`);
    }
  };

  const columns = [
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Number of Document", dataIndex: "numDocs", key: "numDocs" },
    {
      title: "Rejected Documents",
      key: "rejectedDocs",
      render: (_, record) => (
        <span style={{ color: "red" }}>
          {record.status === "Rejected" ? 1 : 0}
        </span>
      )
    },
    { title: "Created At", dataIndex: "createdAt", key: "createdAt" },
    { title: "Last Activity Date", dataIndex: "lastActivity", key: "lastActivity" },
    { title: "Request Status", dataIndex: "status", key: "status" },
    {
      title: "Action",
      key: "action",
      render: (_, record) => {
        const menu = (
          <Menu onClick={({ key }) => handleMenuClick(key, record)}>
            <Menu.Item key="1">View</Menu.Item>

            <Menu.Item key="3" style={{ color: "red" }}>
              <Popconfirm
                title="Are you sure to delete this document?"
                onConfirm={() => handleDelete(record)}
                okText="Yes"
                cancelText="No"
              >
                Delete
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["hover"]}>
            <MoreOutlined style={{ fontSize: "18px", cursor: "pointer" }} />
          </Dropdown>
        );
      },
    },
  ];

  return <Table columns={columns} dataSource={data} bordered rowKey="key" />;
}

export default DocumentTable;