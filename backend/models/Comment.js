import mongoose from 'mongoose';
const CommentSchema = new mongoose.Schema({
postId: { type: mongoose.Schema.Types.ObjectId, ref: 'BlogPost', index: true },
userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
content: String,
isDeleted: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
