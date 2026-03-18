import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function AuthCheck({ children }) {

  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState(false);

  useEffect(() => {

    fetch("http://localhost:5000/auth-check", {
      method: "GET",
      credentials: "include"
    })
    .then((res) => {
      if (res.status === 200) {
        setAuth(true);
      } else {
        setAuth(false);
      }
      setLoading(false);
    })
    .catch(() => {
      setAuth(false);
      setLoading(false);
    });

  }, []);

  if (loading) return <h3>Loading...</h3>;

  if (!auth) return <Navigate to="/" />;

  return children;   // ⭐ important
}

export default AuthCheck;