import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Upload, message, Table, Modal, Select, Tag } from "antd";
import Header from "../Header";

function DocumentDetail() {
  const { id } = useParams(); // documentId
  const [placeholders, setPlaceholders] = useState([]);
  const [excelData, setExcelData] = useState([]);
  const [assignedDocs, setAssignedDocs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [courts, setCourts] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [selectedOfficer, setSelectedOfficer] = useState(null);

  // ---------------- Fetch document details ----------------
  // useEffect(() => {
  //   fetch(`http://localhost:5000/api/document/${id}`,{
  //     method: "GET",
  //     credentials: "include"
  //   })
  //     .then((res) => res.json())
  //     .then((data) => {
  //       if (data.success) {
  //         const doc = data.data;
  //         setPlaceholders(doc.placeholders || []);
  //         if (doc.documents && doc.documents.length > 0) {
  //           setExcelData(doc.documents);
  //         }
  //       }
  //     })
  //     .catch(() => message.error("Failed to load document"));
  // }, [id]);

  // ---------------- Fetch assigned docs ----------------
  useEffect(() => {
  fetch(`http://localhost:5000/api/document/${id}`, {
    method: "GET",
    credentials: "include"
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success) {
        const doc = data.data;

        setPlaceholders(doc.placeholders || []);
        setExcelData(doc.documents || []);

        // 👇 add this
        setAssignedDocs([
          {
            signature: doc.signature,
            status: doc.status
          }
        ]);
      }
    })
    .catch(() => message.error("Failed to load document"));
}, [id]);

  // ---------------- Fetch courts ----------------
  useEffect(() => {
    fetch(`http://localhost:5000/api/admin/court`,{
      method: "GET",
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setCourts(data.data || []);
      })
      .catch(() => message.error("Failed to load courts"));
  }, []);

  // ---------------- Fetch officers when court changes ----------------
  const handleCourtChange = (courtId) => {
    setSelectedCourt(courtId);
    setSelectedOfficer(null);

    fetch(`http://localhost:5000/api/admin/court/${courtId}/officers`,{
      method: "GET",
      credentials: "include"
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setOfficers(data.officers || []);
        else setOfficers([]);
      })
      .catch(() => {
        setOfficers([]);
        message.error("Failed to load officers");
      });
  };

  // ---------------- Handle file upload ----------------
  const handleUpload = async ({ file }) => {
    const formData = new FormData();
    formData.append("excelFile", file);

    try {
      const res = await fetch(
        `http://localhost:5000/api/document/${id}/upload-excel`,
        { method: "POST", body: formData, credentials: "include"}
      );
      const data = await res.json();
      if (data.success) {
        message.success("Excel uploaded successfully");
        setExcelData(data.excelData);
      } else {
        message.error(data.message || "Upload failed");
      }
    } catch (err) {
      console.error(err);
      message.error("Something went wrong");
    }
  };

  // ---------------- Download excel ----------------
  const handleDownload = () => {
    window.open(`http://localhost:5000/api/document/${id}/download-excel`);
  };

  // ---------------- Send document (assign to officer) ----------------
  const handleSend = async () => {
    if (!selectedCourt) return message.error("Please select a court");
    if (!selectedOfficer) return message.error("Please select an officer");

    try {
      const res = await fetch(
        "http://localhost:5000/api/assignments/assign",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentId: id,
            officerId: selectedOfficer,
          }),
        }
      );
      const data = await res.json();
      if (data.success) {
        message.success("Document assigned successfully");
        setIsModalOpen(false);
        // Refresh assigned docs
        fetch(`http://localhost:5000/api/document/${id}`,{
          method: "GET",
          credentials: "include"
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.success) setAssignedDocs(data.data);
          });
      } else {
        message.error(data.message || "Failed to assign");
      }
    } catch {
      message.error("Something went wrong");
    }
  };

  // ---------------- Merge assigned status with excel data ----------------
  const mergedData = excelData.map((row, idx) => {
    const assigned = assignedDocs[idx]; // simple mapping by index
    return {
      ...row,
      status: assigned?.status || "Pending",
      remarks: assigned?.remarks || "-",
      signature: assigned?.signature || null,
      key: idx,
    };
  });

  // ---------------- Columns ----------------
  const dynamicColumns = placeholders.map((ph, idx) => {
    const cleanPh = ph.replace(/[{}]/g, "");
    return { title: cleanPh, dataIndex: cleanPh, key: `${cleanPh}_${idx}` };
  });

const fixedColumns = [
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    fixed: "right",
    width: 150,
    render: (val) => <Tag>{val}</Tag>,
  },

  {
    title: "Signature",
    dataIndex: "signature",
    key: "signature",
    fixed: "right",
    width: 200,
    render: (sig) =>
      sig ? (
        <img
          src={`http://localhost:5000/${sig.replace(/\\/g, "/")}`}
          height="40"
        />
      ) : (
        <Tag color="orange">Not Signed</Tag>
      ),
  },

  {
    title: "Actions",
    key: "actions",
    fixed: "right",
    width: 150,
    render: (_, record) => (
      <Button
        size="small"
        type="link"
        onClick={() => setIsModalOpen(true)}
        disabled={record.status === "Completed"}
      >
        Send
      </Button>
    ),
  },
];

  return (
    <>
    <Header />
      <div className="px-10 py-5">
      <div className="flex gap-4 mb-5">
        <Upload customRequest={handleUpload} showUploadList={false}>
          <Button type="primary">Upload Excel</Button>
        </Upload>
        <Button onClick={handleDownload}>Download Excel</Button>
      </div>

      <Table
        dataSource={mergedData}
        columns={[...dynamicColumns, ...fixedColumns]}
        bordered
        scroll={{ x: "max-content" }}
      />

      {/* Modal */}
      <Modal
        title="Send Document to Officer"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSend}
      >
        <div className="flex flex-col gap-4">
          <div>
            <label className="font-medium">Select Court:</label>
            <Select
              style={{ width: "100%" }}
              placeholder="Choose Court"
              value={selectedCourt}
              onChange={handleCourtChange}
              options={courts.map((c) => ({ value: c._id, label: c.name }))}
            />
          </div>

          <div>
            <label className="font-medium">Select Officer:</label>
            {officers.length > 0 ? (
              <Select
                style={{ width: "100%" }}
                placeholder="Choose Officer"
                value={selectedOfficer}
                onChange={setSelectedOfficer}
                options={officers.map((o) => ({
                  value: o._id,
                  label: o.email,
                }))}
              />
            ) : selectedCourt ? (
              <p className="text-red-500 mt-2">Officer is not in this court</p>
            ) : (
              <p className="text-gray-500 mt-2">Select a court first</p>
            )}
          </div>
        </div>
      </Modal>
    </div>
    </>
  );
}

export default DocumentDetail;
