import React, { useState, useEffect } from "react";
import Header from "./Header";
import Table from "./CreateTable";
import { Card } from "antd";
import { FaArrowRight } from "react-icons/fa";

function InfoCard({ title, value }) {
    return (
        <Card className="shadow-md rounded-lg cursor-pointer">
        <div className="flex items-center justify-between">
            <div>
            <h1 className="text-lg font-bold">{title}</h1>
            <p className="text-xl">{value}</p>
            </div>
            <FaArrowRight className="text-gray-600" />
        </div>
        </Card>
    );
    }

function Admin() {
  const [stats, setStats] = useState({
    courts: 0,
    readers: 0,
    officers: 0,
    signedDocs: 0,
  });

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/stats",{
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  useEffect(() => { fetchStats(); }, []);

    const cardsData = [
        { title: "Courts", value: stats.courts },
        { title: "Reader", value: stats.readers },
        { title: "Officers", value: stats.officers },
        { title: "Document Signed", value: stats.signedDocs },
    ];

    return (
    <>
      <Header />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
        {cardsData.map((card, index) => (
          <InfoCard key={index} title={card.title} value={card.value} />
        ))}
      </div>
      <Table onUpdateStats={fetchStats} signedDocs={stats.signedDocs}/>
    </>
  );
}

export default Admin;
