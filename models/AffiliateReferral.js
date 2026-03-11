const mongoose = require("mongoose");

const affiliateReferralSchema = new mongoose.Schema({

  yourFirstName:{
    type:String,
    required:true
  },

  yourLastName:{
    type:String,
    required:true
  },

  yourPhone:{
    type:String,
    required:true
  },

  yourEmail:{
    type:String,
    required:true
  },

  referrerCode:{
    type:String,
    required:true
  },

  refFirstName:{
    type:String,
    required:true
  },

  refLastName:{
    type:String,
    required:true
  },

  refPhone:{
    type:String,
    required:true
  },

  refEmail:{
    type:String,
    required:true
  },

  businessName:{
    type:String,
    required:true
  },

  businessType:{
    type:String,
    required:true
  },

  status:{
    type:String,
    enum:["New","Contacted","Qualified","Closed","Rejected"],
    default:"New"
  },

  source:{
    type:String,
    default:"Affiliate Refer Now"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("AffiliateReferral",affiliateReferralSchema);