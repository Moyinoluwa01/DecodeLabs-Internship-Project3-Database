var express        = require("express");
var router         = express.Router();
var postController = require("../controllers/postController");

router.get("/",       postController.getAllPosts);
router.get("/:id",    postController.getPostById);
router.post("/",      postController.createPost);
router.put("/:id",    postController.updatePost);
router.delete("/:id", postController.deletePost);

module.exports = router;
