const jwt = require('jsonwebtoken')
const config = require("../Database/config");
const mysqlcon = require('../Database/connection');

const verify = async(req,res,next)=>{
    try {
        const {authorization} = req.headers
        if(!authorization)return res.status(404).json({message:"JWT Not Found💀"})
        const Token = authorization.replace('Bearer ','')
        const {id} = jwt.verify(Token,config.JWT_SECRET_KEY);
        const userData = await mysqlcon('SELECT * FROM tbl_admin WHERE id = ?',[id])
        req.user = userData[0]
        next()
    } catch (error) {
       res.status(401).json({
        error
       }) 
    }
  
}

module.exports = verify