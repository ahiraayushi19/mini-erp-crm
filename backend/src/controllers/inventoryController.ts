import { Request, Response } from "express";
import { pool } from "../db/database";

export const stockIn = async (req: Request, res: Response) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      return res.status(400).json({
        message: "Product ID and a valid quantity are required"
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET stock_quantity = stock_quantity + $1
       WHERE id = $2
       RETURNING *`,
      [quantity, product_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    await pool.query(
      `INSERT INTO inventory_transactions
       (product_id, transaction_type, quantity)
       VALUES ($1, $2, $3)`,
      [product_id, "STOCK_IN", quantity]
    );

    res.json({
      message: "Stock added successfully",
      product: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to add stock"
    });
  }
};
export const stockOut = async (req: Request, res: Response) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      return res.status(400).json({
        message: "Product ID and a valid quantity are required"
      });
    }

    const productResult = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const product = productResult.rows[0];

    if (product.stock_quantity < quantity) {
      return res.status(400).json({
        message: "Insufficient stock",
        available_stock: product.stock_quantity
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET stock_quantity = stock_quantity - $1
       WHERE id = $2
       RETURNING *`,
      [quantity, product_id]
    );

    await pool.query(
      `INSERT INTO inventory_transactions
       (product_id, transaction_type, quantity)
       VALUES ($1, $2, $3)`,
      [product_id, "STOCK_OUT", quantity]
    );

    res.json({
      message: "Stock removed successfully",
      product: result.rows[0]
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to remove stock"
    });
  }
};

export const getInventoryHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await pool.query(
      `SELECT 
         inventory_transactions.id,
         inventory_transactions.product_id,
         products.name AS product_name,
         inventory_transactions.transaction_type,
         inventory_transactions.quantity,
         inventory_transactions.created_at
       FROM inventory_transactions
       JOIN products
         ON inventory_transactions.product_id = products.id
       ORDER BY inventory_transactions.id DESC`
    );

    res.json({
      transactions: result.rows
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch inventory history"
    });
  }
};