import { useState, useEffect } from "react";
import { Button, message } from "antd";
import CreateRequestModal from "../component/reader/CreateRequestModel";
import DocumentTable from "../component/reader/DocumentTable";
import Header from "../component/Header.jsx";

function Reader() {
  const [visible, setVisible] = useState(false);
  const [documents, setDocuments] = useState([]);

  // Fetch all requests
  const fetchRequests = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/document", { credentials: "include" });
      const data = await res.json();
      if (data.success) {
        setDocuments(
  data.data.map((doc) => ({
    key: doc._id,
    title: doc.Doctitle,
    description: doc.Description,
    numDocs: doc.documents ? doc.documents.length : 0,
    rejectedDocs: doc.rejectedDocuments || 0,
    createdAt: doc.createdAt?.split("T")[0] || "-",
    lastActivity: doc.updatedAt?.split("T")[0] || "-",
    status: doc.status || "Pending",
  }))
);
      }
    } catch (err) {
      console.error(err);
      message.error("Failed to load requests");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Handle create request
const handleCreate = async (values) => {
  try {
    const formData = new FormData();
    formData.append("title", values.title);  
    formData.append("description", values.description);
    
    if (values.file && values.file[0]) {
      formData.append("templateFile", values.file[0].originFileObj);
    }

    const res = await fetch("http://localhost:5000/api/document", {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok) return message.error(data.message || "Bad request");

    if (data.success) {
      message.success("Request created successfully");
      fetchRequests(); 
      setVisible(false);
    } else {
      message.error(data.message || "Something went wrong");
    }
  } catch (err) {
    console.error(err);
    message.error("Something went wrong");
  }
};


  return (
    <>
    <Header />
      <div className="px-10 py-5">
      <Button type="primary" onClick={() => setVisible(true)}>
        Create New Request
      </Button>

      <DocumentTable data={documents} />

      <CreateRequestModal
        visible={visible}
        onCancel={() => setVisible(false)}
        onCreate={handleCreate}
      />
    </div>
    </>
  );
}

export default Reader;
