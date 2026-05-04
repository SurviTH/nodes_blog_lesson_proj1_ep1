const express = require('express');
const router = express.Router();
const Post = require('../models/post');
const User = require('../models/user');
const becrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const adminLayout = '../views/layouts/admin';
const jwtSecret = process.env.JWT_SECRET;
const methodOverride = require('method-override');

router.use(methodOverride('_method'));

// Admin Dashboard
// GET / Home - Login Page
router.get('/admin', async (req, res) => {
    try {
        const locals = {
            title: 'Admin Dashboard',
            description: 'Manage your blog posts'
        }
        // const posts = await Post.find().sort({ createdAt: -1 });
        res.render('admin/index', { layout: adminLayout, locals });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// router.post('/admin', async (req, res) => {
//     try {
//         // const locals = {
//         //     title: 'Admin Dashboard',
//         //     description: 'Manage your blog posts'
//         // }
//         const { username, password } = req.body;
//         console.log('req', req.body);
//         if(req.body.username === 'admin' && req.body.password === 'password') {
//             res.send('You\'re Logged In');
//         } else {
//             res.status(400).send('Invalid credentials');
//         }
//         const user = await User.findOne({ username });
//         if (!user) {
//             return res.status(400).send('Invalid credentials');
//         }
//         // Here you should add password hashing and comparison logic
//         if (user.password !== password) {
//             return res.status(400).send('Invalid credentials');
//         }
//         res.render('admin/index', { layout: adminLayout }, locals);
//     } catch (error) {

//     }
// })

router.post('/admin', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).send('Invalid credentials');
        }
        const isMatch = await becrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).send('Invalid credentials');
        }
        const token = jwt.sign({ userId: user._id }, jwtSecret, { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true });
        res.redirect('/dashboard');
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
})

// Admin Dashboard
router.get('/dashboard', async (req, res) => {
    try {
        const token = req.cookies.token;
        const data = await Post.find().sort({ createdAt: -1 });
        if (!token) {
            return res.redirect('/admin');
        }
        jwt.verify(token, jwtSecret, (err, decoded) => {
            if (err) {
                return res.redirect('/admin');
            }
            const locals = {
                title: 'Admin Dashboard',
                description: 'Manage your blog posts'
            }
            res.render('admin/dashboard', { layout: adminLayout, locals, data });
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
    // try {
    //     res.render('admin/dashboard');
    // } catch (e) {
    //     console.error(e);
    //     res.status(500).send('Server Error');
    // }
});

// GET / Admin ADD POST
router.get('/add-post', async (req, res) => {
    try {
        const token = req.cookies.token;
        const data = await Post.find().sort({ createdAt: -1 });
        if (!token) {
            return res.redirect('/admin');
        }
        jwt.verify(token, jwtSecret, (err, decoded) => {
            if (err) {
                return res.redirect('/admin');
            }
            const locals = {
                title: 'Add New Post',
                description: 'Create a new blog post'
            }
            res.render('admin/add-post', { layout: adminLayout, locals, data });
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
});

// POST / Admin ADD POST
router.post('/add-post', async (req, res) => {
    try {
        console.log(req.body);
        try {
            const newPost = new Post({
                title: req.body.title,
                body: req.body.body
            });
            await newPost.save();
            res.redirect('/dashboard');
        } catch (e) {
            console.error(e);
        }
    } catch (e) {
        console.error(e);
        res.status(500).send('Server Error');
    }
});

// GET / Admin Edit POST
router.get('/edit-post/:id', async (req, res) => {
    try {
        const token = req.cookies.token;
        const post = await Post.findById(req.params.id);
        if (!token) {
            return res.redirect('/admin');
        }
        jwt.verify(token, jwtSecret, (err, decoded) => {
            if (err) {
                return res.redirect('/admin');
            }
            const locals = {
                title: 'Edit Post',
                description: 'Edit your blog post'
            }
            res.render('admin/edit-post', { layout: adminLayout, locals, data: post });
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
});

// GET / Admin Edit POST
router.get('/edit-post/:id', async (req, res) => {
    try {
        const token = req.cookies.token;
        const post = await Post.findById(req.params.id);
        if (!token) {
            return res.redirect('/admin');
        }
        jwt.verify(token, jwtSecret, (err, decoded) => {
            if (err) {
                return res.redirect('/admin');
            }
            const locals = {
                title: 'Edit Post',
                description: 'Edit your blog post'
            }
            res.render('admin/edit-post', { layout: adminLayout, locals, data: post });
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Server Error');
    }
});

// PUT / Admin Edit POST
router.put('/edit-post/:id', async (req, res) => {
    try {
        // const { title, body } = req.body;
        await Post.findByIdAndUpdate(req.params.id, { 
            title: req.body.title,
            body: req.body.body,
            updatedAt: Date.now()
        });
        res.redirect(`/edit-post/${req.params.id}`);
    } catch (e) {
        console.error(e);
        res.status(500).send('Server Error');
    }
});

// DELETE / Admin Delete POST
router.delete('/delete-post/:id', async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.redirect('/dashboard');
    } catch (e) {
        console.error(e);
        res.status(500).send('Server Error');
    }
});

// Admin Registation
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        const hashedPassword = await becrypt.hash(password, 10);
        try {
            const user = await User.create({ username, password: hashedPassword });
            res.status(201).json({ message: 'User registered successfully' });
        } catch (error) {
            if (error.code === 11000) {
                res.status(400).json({ message: 'Username already exists' });
            } else {
                res.status(500).json({ message: 'Error registering user' });
            }
        }
    } catch (error) {
        res.status(500).json({ message: 'Error registering user' });
    }
});

// admin Logout
router.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});

module.exports = router;