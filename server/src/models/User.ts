import { Schema, model } from "mongoose";

const userSchema = new Schema({
    email : {type : String, required : true, unique : true, lowercase : true, trim : true},
    passwordHash : {type : String, required : true, select : false},
    dateOfBirth : {type : Date, required : true},
    name: { type: String, trim: true, maxlength: 50 },
    about: { type: String, maxlength: 500 },
    photos: [{ url: String, publicId: String, caption: { type: String, maxlength: 150 } }],
    }, {timestamps : true});

export const User = model("User", userSchema);

