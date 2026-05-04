const express = require('express');
const router = express.Router();
const Post = require('../models/post');

// Home Page
router.get('/', async (req, res) => {
    const locals = {
        title: 'Home',
        description: 'Welcome to the Home Page'
    }

    let perPage = 10;
    let page = req.query.page || 1;

    const data = await Post.aggregate([ 
        { $sort: { createdAt: -1 } } 
    ])
    .skip(perPage * page - perPage)
    .limit(perPage)
    .exec();

    const count = await Post.countDocuments();
    const nextPage = parseInt(page) + 1;
    const hasNextPage = nextPage <= Math.ceil(count / perPage);

    //     {
    //     $project: {
    //         title: 1,
    //         body: 1,
    //         createdAt: 1,
    //         year: { $year: '$createdAt' },
    //         month: { $month: '$createdAt' },
    //         day: { $dayOfMonth: '$createdAt' }
    //     }
    // },
    // {
    //     $sort: { createdAt: -1 }
    // },
    // {
    //     $skip: perPage * page - perPage
    // },
    // {
    //     $limit: perPage
    // }

    try {
        // const data = await Post.find();
        res.render('index', { 
            locals, 
            data,
            currentpage: page,
            nextPage: hasNextPage ? nextPage : null,
            currentRoute: '/'
        });
    } catch (err) {
        console.log('Error fetching posts:', err);
    }
    // res.send('Welcome to the Home Page');
});

// router.get('/', async (req, res) => {
//     const locals = {
//         title: 'Home',
//         description: 'Welcome to the Home Page'
//     }

//     try {
//         const data = await Post.find();
//         res.render('index', { locals, data });
//     } catch (err) {
//         console.log('Error fetching posts:', err);
//     }
//     // res.send('Welcome to the Home Page');
// });

// Get Method / Home Page
// const insertPostData = async (req, res) => {
//     Post.insertMany([
//         {
//             title: 'First Post',
//             body: 'This is the body of the first post'
//         },
//         {
//             title: 'Second Post',
//             body: 'This is the body of the second post'
//         },
//         {
//             title: 'Third Post',
//             body: 'This is the body of the third post'
//         }
//     ]).then(() => {
//         console.log('Data inserted successfully');
//     }).catch((err) => {
//         console.error('Error inserting data:', err);
//     });
// }
// insertPostData();

// POST Id
router.get('/post/:id', async (req, res) => {
    const postId = req.params.id;
    try {
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).send('Post not found');
        }
        const locals = {
            title: post.title,
            description: post.body
        }
        res.render('post', { locals, post, currentRoute: `/post/${postId}` });
    } catch (err) {
        console.log('Error fetching post:', err);
        res.status(500).send('Internal Server Error');
    }
});

// Post Method / Search Term
router.post('/search', async (req, res) => {
    try {
        const locals = {
            title: 'Search Results',
            description: 'Search results for your query'
        }

        let searchTerm = req.body.searchTerm;
        // console.log('Search Term:', searchTerm);
        const searchNoSpecialChars = searchTerm.replace(/[^a-zA-Z0-9 ]/g, '');
        const data = await Post.find({
            $or: [
                { title: { $regex: searchNoSpecialChars, $options: 'i' } },
                { body: { $regex: searchNoSpecialChars, $options: 'i' } }
            ]
        });
        res.render('search', { locals, data });

        // res.send(searchTerm);
    } catch (e) {
        console.error('Error occurred while searching:', e);
        res.status(500).send('Internal Server Error');
    }
})

// About Page

router.get('/about', (req, res) => {
    const locals = {
        title: 'About',
        description: 'Learn more about us on this page'
    }
    res.render('about', { locals, currentRoute: '/about' });
    // res.send('This is the About Page');
});

module.exports = router;