const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const getBooksAsync = () => {
  return new Promise((resolve) => {
    resolve(books);
  });
};

public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  const exists = users.some((user) => user.username === username);
  if (exists) {
    return res.status(409).json({ message: "User already exists!" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getBooksAsync();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  getBooksAsync()
    .then((data) => {
      if (data[isbn]) {
        return res.status(200).send(JSON.stringify(data[isbn], null, 4));
      }
      return res.status(404).json({ message: "Book not found" });
    })
    .catch(() => res.status(500).json({ message: "Error retrieving book" }));
});

// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  const authorParam = req.params.author.toLowerCase();
  try {
    const data = await getBooksAsync();
    const result = {};
    Object.keys(data).forEach((key) => {
      if (data[key].author && data[key].author.toLowerCase() === authorParam) {
        result[key] = data[key];
      }
    });
    if (Object.keys(result).length > 0) {
      return res.status(200).send(JSON.stringify(result, null, 4));
    }
    return res.status(404).json({ message: "No books found for this author" });
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const titleParam = req.params.title.toLowerCase();
  getBooksAsync()
    .then((data) => {
      const result = {};
      Object.keys(data).forEach((key) => {
        if (data[key].title && data[key].title.toLowerCase() === titleParam) {
          result[key] = data[key];
        }
      });
      if (Object.keys(result).length > 0) {
        return res.status(200).send(JSON.stringify(result, null, 4));
      }
      return res.status(404).json({ message: "No books found with this title" });
    })
    .catch(() => res.status(500).json({ message: "Error retrieving books by title" }));
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews || {}, null, 4));
  }
  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;
