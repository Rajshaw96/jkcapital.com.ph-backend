const mongoose = require("mongoose");

const affiliateSignupSchema = new mongoose.Schema({

  firstName:{ type:String, required:true },

  lastName:{ type:String, required:true },

  email:{
    type:String,
    required:true,
    unique:true   // prevent duplicate email
  },

  username:{ type:String },

  password:{ type:String },

  referralCode:{ type:String },

  referralUrl:{ type:String },

  street1:{ type:String, required:true },

  street2:{ type:String },

  city:{ type:String, required:true },

  region:{ type:String, required:true },

  postalCode:{ type:String, required:true },

  country:{ type:String, required:true },

  socialUrl:{ type:String, required:true },

  commissionType:{ type:String, required:true },

  status:{
    type:String,
    enum:["New","Approved","Rejected","Blocked"],
    default:"New"
  },

  source:{
    type:String,
    default:"Affiliate Signup"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("AffiliateSignup", affiliateSignupSchema);