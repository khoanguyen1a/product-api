import express from "express";
import productRoutes from "./routes/productRoutes.js";

const app = express();

const PORT = 3000;

app.use(express.json());


app.use("/api/products", productRoutes);


app.get("/", (req, res) => {
  res.status(200).json({
    message: "Product API is running.",
  });
});


app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

app.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );
});