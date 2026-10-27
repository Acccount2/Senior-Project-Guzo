import mongoose from 'mongoose';
const BlogPostSchema = new mongoose.Schema({
authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
title: String,
slug: { type: String, unique: true, index: true },
excerpt: String,
content: String,
coverImage: String,
tags: [String],
published: { type: Boolean, default: false },
publishedAt: Date
}, { timestamps: true });
export default mongoose.models.BlogPost || mongoose.model('BlogPost', BlogPostSchema);
