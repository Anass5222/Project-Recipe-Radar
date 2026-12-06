import bcrypt from "bcrypt";
import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(

    {
      name: {
       type: String,
       required: true,
       trim: true
     },
      email: {
       type: String,
       required: true,
       unique: true,
       trim: true,
       lowercase: true
      },
      password: {
       type: String,
       required: true,
       minlength: 8
      },
      role: {
       type: String,
       enum: ["admin", "manager", "user"],
       default: "user",
       required: true
      },
      isActive: {
       type: Boolean,
       default: true
      },
    },
    
    {
        timestamps: true
    }
);
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);

});
const User = mongoose.model("User", userSchema);

export default User;