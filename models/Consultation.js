const mongoose = require("mongoose");

const consultationSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true
  },

  mobile:{
    type:String,
    required:true
  },

  date:{
    type:String,
    required:true
  },

  hour:{
    type:String,
    required:true
  },

  minute:{
    type:String,
    required:true
  },

  status:{
    type:String,
    enum:["New","Contacted","Completed","Cancelled"],
    default:"New"
  },

  source:{
    type:String,
    default:"Consultation Popup"
  }

},{
  timestamps:true,
  versionKey:false
});

module.exports = mongoose.model("Consultation", consultationSchema);