import { useEffect, useState } from "react";
import { Table, Button, message, Tag, Dropdown, Modal } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import Header from "../component/Header.jsx";

function OfficerDashboard() {
  const [docs, setDocs] = useState([]);
  const [viewDoc, setViewDoc] = useState(null);
  const [open, setOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [file, setFile] = useState(null);

  const getOfficerId = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/assignments/assign", {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();
      console.log("officer", data);

      if (data.success) {
        setDocs(data.data);
      } else {
        throw new Error("Not logged in");
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to get officer id");
    }
  };

  useEffect(() => {
    getOfficerId();
  }, []);

  const handleView = (record) => {
    setViewDoc(record);
    setOpen(true);
  };

  const handleUpload = async () => {
  if (!file) {
    message.error("Select signature file");
    return;
  }

  const formData = new FormData();
  formData.append("signature", file);

  try {
    const res = await fetch(
      `http://localhost:5000/api/assignments/upload-signature/${selectedDoc._id}`,
      {
        method: "PUT",
        credentials: "include",
        body: formData,
      }
    );

    const data = await res.json();

    if (data.success) {
      message.success("Signature uploaded");

      setUploadOpen(false);
      setFile(null);

      // reload docs
      getOfficerId();
    } else {
      message.error("Upload failed");
    }
  } catch (err) {
    console.error(err);
    message.error("Server error");
  }
};

const handleReject = async (record) => {
  try {
    const res = await fetch(
      `http://localhost:5000/api/assignments/reject/${record._id}`,
      {
        method: "PUT",
        credentials: "include",
      }
    );

    const data = await res.json();

    if (data.success) {
      message.success("Document rejected");
      getOfficerId();
      setOpen(false);
    } else {
      message.error(data.message);
    }
  } catch (err) {
    console.error(err);
    message.error("Server error");
  }
};

const columns = [
  { title: "Document Name", dataIndex: ["documentId", "title"], key: "title" },

  {
    title: "Status",
    dataIndex: "status",
    key: "status",
//     render: (status, record) => (
//   <Tag color={record.signature ? "green" : "orange"}>
//     {record.signature ? "Signed" : status}
//   </Tag>
// )
render: (status, record) => {
  let color = "orange";

  if (record.signature) color = "green";
  if (status === "Rejected") color = "red";

  return <Tag color={color}>{record.signature ? "Signed" : status}</Tag>;
}
  },

  {
    title: "Buttons",
    key: "buttons",
    render: (_, record) => {
      const menuItems = [
        {
          key: "1",
          label: "View",
          onClick: () => handleView(record),
        },
        {
          key: "2",
          label: (
            <span
              style={{
                color:
                  record.signature || record.status === "Rejected"
                    ? "#bfbfbf"
                    : "red",
              }}
            >
              Reject
            </span>
          ),
          disabled: Boolean(record.signature) || record.status === "Rejected",
          onClick: () => handleReject(record),
        },
        {
          key: "3",
          label: <span>Upload Signature</span>,
          disabled: Boolean(record.signature) || record.status === "Rejected",
          onClick: () => {
            setSelectedDoc(record);
            setUploadOpen(true);
          },
        },
      ];

      return (
        <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
          <MoreOutlined style={{ fontSize: "18px", cursor: "pointer" }} />
        </Dropdown>
      );
    },
  },
];

  return (
    <>
      <Header />

      <div className="p-6">
        <h2 className="text-xl mb-4">My Assigned Documents</h2>

        <Table
          rowKey="_id"
          dataSource={docs.flatMap((item) =>
            item.documentId.documents.map((doc) => ({
              ...doc,
              _id: item._id,
              status: item.status,
              signature: item.signature,
              documentId: item.documentId,
            }))
          )}
          columns={columns}
        />
      </div>

      <Modal
        title="Document Details"
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button
              key="upload"
              type="primary"
              disabled={!!viewDoc?.signature || viewDoc?.status === "Rejected"}
              onClick={() => {
                setSelectedDoc(viewDoc);
                setUploadOpen(true);
              }}
              >
              Upload Signature
          </Button>,
          <Button 
          key="delete" 
          danger
          disabled={!!viewDoc?.signature || viewDoc?.status === "Rejected"}
          onClick={() => console.log("reject", viewDoc)}>
            Reject
          </Button>,
        ]}
      >
        {viewDoc &&
          Object.entries(viewDoc).map(([key, value]) => {
            if (["_id", "status", "documentId"].includes(key)) return null;

            // SIGNATURE FIELD
            if (key.toLowerCase() === "signature") {
              return (
                <div key={key} style={{ marginTop: "20px" }}>
                  <b>Signature :</b>

                  {value ? (
                    <div>
                      <img src={`http://localhost:5000/${value.replace(/\\/g, "/")}`}
                      alt="signature" 
                      style={{ height: "60px" }} 
                      />
                    </div>
                  ) : (
                    <>
                      <p>Not Signed</p>
                      <div
                        style={{
                          borderBottom: "2px solid black",
                          width: "200px",
                          marginTop: "10px",
                        }}
                      ></div>
                    </>
                  )}
                </div>
              );
            }

            return (
              <p key={key}>
                <b>{key} :</b> {value?.toString() || "Not Signed"}
              </p>
            );
          })}
      </Modal>

      <Modal
        title="Upload Signature"
        open={uploadOpen}
        onCancel={() => setUploadOpen(false)}
        onOk={handleUpload}
      >
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
        />
      </Modal>
    </>
  );
}

export default OfficerDashboard;