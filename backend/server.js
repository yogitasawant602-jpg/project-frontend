const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

/* Test API */
app.get("/", (req, res) => {
  res.send("Backend running successfully");
});


/* Get all bookings */
app.get("/bookings", (req, res) => {

  const sql = "SELECT * FROM table_booking ORDER BY booking_id DESC";

  db.query(sql, (err, result) => {

    if (err) {
      console.log("Fetch Error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    res.json(result);

  });

});


/* Add booking */
app.post("/bookings", (req, res) => {

  const {
    customer_name,
    contact_number,
    email,
    table_number,
    number_of_guests,
    booking_date,
    booking_time,
    special_request,
    advance_payment
  } = req.body;

  /* Prevent past booking dates */
  const today = new Date().toISOString().split("T")[0];

  if (booking_date < today) {
    return res.status(400).json({
      message: "Past booking date not allowed"
    });
  }

  const sql = `
  INSERT INTO table_booking 
  (customer_name,contact_number,email,table_number,
  number_of_guests,booking_date,booking_time,
  special_request,advance_payment)
  VALUES (?,?,?,?,?,?,?,?,?)
  `;

  db.query(sql, [
    customer_name,
    contact_number,
    email,
    table_number,
    number_of_guests,
    booking_date,
    booking_time,
    special_request,
    advance_payment
  ], (err, result) => {

    if (err) {
      console.log("Insert Error:", err);
      return res.status(500).json({
        message: "Failed to add booking"
      });
    }

    res.json({
      message: "Booking added successfully",
      booking_id: result.insertId
    });

  });

});


/* Delete booking */
app.delete("/bookings/:id", (req, res) => {

  const bookingId = req.params.id;

  const sql = "DELETE FROM table_booking WHERE booking_id=?";

  db.query(sql, [bookingId], (err, result) => {

    if (err) {
      console.log("Delete Error:", err);
      return res.status(500).json({
        message: "Delete failed"
      });
    }

    res.json({
      message: "Booking deleted successfully"
    });

  });

});


/* Update booking status */
app.put("/bookings/status/:id", (req, res) => {

  const bookingId = req.params.id;
  const { status } = req.body;

  const sql = "UPDATE table_booking SET status=? WHERE booking_id=?";

  db.query(sql, [status, bookingId], (err, result) => {

    if (err) {
      console.log("Update Error:", err);
      return res.status(500).json({
        message: "Status update failed"
      });
    }

    res.json({
      message: "Status updated successfully"
    });

  });

});


/* Start server */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});