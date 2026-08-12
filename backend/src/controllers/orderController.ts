import { Request, Response } from "express";
import { pool } from "../db/database";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customer_id, items } = req.body;

    if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Customer ID and order items are required"
      });
    }

    let totalAmount = 0;

    for (const item of items) {
      const { product_id, quantity } = item;

      if (!product_id || !quantity || quantity <= 0) {
        return res.status(400).json({
          message: "Invalid product or quantity"
        });
      }

      const productResult = await pool.query(
        "SELECT * FROM products WHERE id = $1",
        [product_id]
      );

      if (productResult.rows.length === 0) {
        return res.status(404).json({
          message: `Product ${product_id} not found`
        });
      }

      const product = productResult.rows[0];

      if (product.stock_quantity < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
          available_stock: product.stock_quantity
        });
      }

      totalAmount += Number(product.price) * quantity;
    }

    const orderResult = await pool.query(
      `INSERT INTO orders (customer_id, total_amount)
       VALUES ($1, $2)
       RETURNING *`,
      [customer_id, totalAmount]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      const { product_id, quantity } = item;

      const productResult = await pool.query(
        "SELECT * FROM products WHERE id = $1",
        [product_id]
      );

      const product = productResult.rows[0];

      await pool.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, product_id, quantity, product.price]
      );

      await pool.query(
        `UPDATE products
         SET stock_quantity = stock_quantity - $1
         WHERE id = $2`,
        [quantity, product_id]
      );

      await pool.query(
        `INSERT INTO inventory_transactions
         (product_id, transaction_type, quantity)
         VALUES ($1, $2, $3)`,
        [product_id, "STOCK_OUT", quantity]
      );
    }

    res.status(201).json({
      message: "Order created successfully",
      order
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create order"
    });
  }
};

export const getOrders = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await pool.query(
      `SELECT
         orders.id,
         orders.customer_id,
         customers.name AS customer_name,
         orders.total_amount,
         orders.created_at
       FROM orders
       JOIN customers
         ON orders.customer_id = customers.id
       ORDER BY orders.id DESC`
    );

    res.json({
      orders: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch orders"
    });
  }
};

export const getOrderById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;

    const orderResult = await pool.query(
      `SELECT
         orders.id,
         orders.customer_id,
         customers.name AS customer_name,
         orders.total_amount,
         orders.created_at
       FROM orders
       JOIN customers
         ON orders.customer_id = customers.id
       WHERE orders.id = $1`,
      [id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const itemsResult = await pool.query(
      `SELECT
         order_items.id,
         order_items.product_id,
         products.name AS product_name,
         order_items.quantity,
         order_items.unit_price
       FROM order_items
       JOIN products
         ON order_items.product_id = products.id
       WHERE order_items.order_id = $1`,
      [id]
    );

    res.json({
      order: orderResult.rows[0],
      items: itemsResult.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch order"
    });
  }
};

export const getOrdersByCustomer = async (
  req: Request,
  res: Response
) => {
  try {
    const { customerId } = req.params;

    const result = await pool.query(
      `SELECT
         orders.id,
         orders.customer_id,
         customers.name AS customer_name,
         orders.total_amount,
         orders.created_at
       FROM orders
       JOIN customers
         ON orders.customer_id = customers.id
       WHERE orders.customer_id = $1
       ORDER BY orders.created_at DESC`,
      [customerId]
    );

    res.json({
      orders: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch customer orders"
    });
  }
};