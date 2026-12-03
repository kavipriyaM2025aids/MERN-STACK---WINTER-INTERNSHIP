import express from 'express';
import ai from '../config/gemini.js';

const router = express.Router();

router.get('/test',(req,res)=>{
    res.send("AI Routes working successfully");
});

router.post('/summarize', async (req, res) => {
    try{
        const{task}=req.body;
      
        // Check whether task is empty
    if (!task || typeof task !== "string" || !task.trim()) {
      return res.status(400).json({
        message: "Task field is required"
      });
    }
    

    const limitedSummary = response.text.slice(0, 200);

    res.json({
    summary: limitedSummary
    });


        const response=await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents:  `Summarize the task in 2 sentence: ${task}`
        });
        res.json({
            summary:response.text
        });
    }catch(error){
        console.error("GEMINI ERROR:",error);
        res.status(500).json({
            message:"Failed to summarize the task"
        ,error:error.message});
    }
});

export default router;