import Enrollment from "../models/enrollmentModel.js";
import Course from "../models/courseModel.js";
import User from "../models/userModel.js";

export const generateCertificate = async (req, res) => {
    try {
        const { courseId } = req.params;

        const enrollment = await Enrollment.findOne({
            student: req.user._id,
            course: courseId,
            completed: true
        });

        if (!enrollment) {
            return res.status(400).json({
                success: false,
                message: "You must complete the course to generate a certificate"
            });
        }

        if (enrollment.certificateUrl) {
            return res.status(200).json({
                success: true,
                certificateUrl: enrollment.certificateUrl,
                message: "Certificate already generated"
            });
        }

        const [course, user] = await Promise.all([
            Course.findById(courseId).select("title"),
            User.findById(req.user._id).select("fullName")
        ]);

        if (!course || !user) {
            return res.status(404).json({ success: false, message: "Course or user not found" });
        }

        const htmlContent = generateCertificateHTML(user.fullName, course.title, enrollment.enrolledAt);

        const certificateData = Buffer.from(htmlContent).toString("base64");
        const certificateUrl = `data:text/html;base64,${certificateData}`;

        enrollment.certificateUrl = certificateUrl;
        await enrollment.save();

        return res.status(200).json({
            success: true,
            certificateUrl,
            message: "Certificate generated successfully"
        });
    } catch (error) {
        console.error("generateCertificate error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

function generateCertificateHTML(studentName, courseTitle, completionDate) {
    const date = new Date(completionDate).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric"
    });
    const certId = `AETHER-${Date.now().toString(36).toUpperCase()}`;

    return `<!DOCTYPE html>
<html>
<head>
<style>
  body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f0f0f0; font-family: 'Georgia', serif; }
  .certificate { width: 800px; padding: 60px; background: white; border: 3px solid #1a1a2e; text-align: center; position: relative; }
  .certificate::before { content: ''; position: absolute; top: 15px; left: 15px; right: 15px; bottom: 15px; border: 1px solid #c0a050; pointer-events: none; }
  .logo { font-size: 32px; font-weight: bold; color: #1a1a2e; margin-bottom: 10px; }
  .subtitle { font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 40px; }
  .heading { font-size: 24px; color: #1a1a2e; margin-bottom: 30px; }
  .name { font-size: 42px; font-weight: bold; color: #c0a050; border-bottom: 2px solid #c0a050; display: inline-block; padding-bottom: 5px; margin-bottom: 20px; }
  .course { font-size: 18px; color: #333; margin-bottom: 10px; font-style: italic; }
  .date { font-size: 14px; color: #666; margin-bottom: 40px; }
  .cert-id { font-size: 11px; color: #999; margin-top: 30px; }
</style>
</head>
<body>
<div class="certificate">
  <div class="logo">AETHERLMS</div>
  <div class="subtitle">Certificate of Completion</div>
  <div class="heading">This certifies that</div>
  <div class="name">${studentName}</div>
  <div class="heading">has successfully completed the course</div>
  <div class="course">"${courseTitle}"</div>
  <div class="date">Completed on ${date}</div>
  <div class="cert-id">Certificate ID: ${certId}</div>
</div>
</body>
</html>`;
}
