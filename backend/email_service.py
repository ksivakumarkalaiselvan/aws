import smtplib
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from dotenv import load_dotenv

# Ensure .env is loaded even when called from a background thread
load_dotenv()

def send_complaint_email(
    admin_email: str,
    admin_name: str,
    student_name: str,
    complaint_title: str,
    complaint_description: str,
    complaint_id: int,
    category: str,
    priority: str,
    attachment_filename: str = None
):
    SMTP_EMAIL = os.getenv("SMTP_EMAIL", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")

    if not SMTP_EMAIL or not SMTP_PASSWORD:
        print("[EMAIL] SMTP credentials not configured. Skipping email.")
        return

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"[NSCET Portal] New Complaint Assigned: {complaint_title}"
        msg["From"] = SMTP_EMAIL
        msg["To"] = admin_email

        priority_color = {
            "high": "#ef4444",
            "medium": "#f59e0b",
            "low": "#22c55e"
        }.get(priority, "#94a3b8")

        attachment_note = ""
        if attachment_filename:
            attachment_note = f"""
            <tr>
              <td style="padding: 8px 0; color: #94a3b8; font-size: 13px;">Attachment</td>
              <td style="padding: 8px 0; color: #e2e8f0; font-size: 13px;">📎 {attachment_filename}</td>
            </tr>
            """

        html = f"""
        <html>
        <body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',Arial,sans-serif;">
          <div style="max-width:600px;margin:40px auto;background:#1e293b;border-radius:16px;overflow:hidden;border:1px solid #334155;">
            
            <!-- Header -->
            <div style="background:linear-gradient(135deg,#0891b2,#1d4ed8);padding:32px;text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;letter-spacing:1px;">NSCET PORTAL</h1>
              <p style="margin:8px 0 0;color:#bae6fd;font-size:13px;">Student Grievance Redressal System</p>
            </div>
            
            <!-- Body -->
            <div style="padding:32px;">
              <p style="color:#94a3b8;font-size:14px;margin:0 0 8px;">Dear <strong style="color:#e2e8f0;">{admin_name}</strong>,</p>
              <p style="color:#94a3b8;font-size:14px;margin:0 0 24px;">
                A new complaint has been assigned to you. Please review and respond promptly.
              </p>
              
              <!-- Complaint Card -->
              <div style="background:#0f172a;border-radius:12px;padding:24px;border:1px solid #334155;margin-bottom:24px;">
                <h2 style="margin:0 0 16px;color:#fff;font-size:18px;">{complaint_title}</h2>
                
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td style="padding:8px 0;color:#94a3b8;font-size:13px;width:120px;">Complaint ID</td>
                    <td style="padding:8px 0;color:#22d3ee;font-size:13px;font-weight:600;">#GRV-{complaint_id:04d}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Student</td>
                    <td style="padding:8px 0;color:#e2e8f0;font-size:13px;">{student_name}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Category</td>
                    <td style="padding:8px 0;color:#e2e8f0;font-size:13px;text-transform:capitalize;">{category}</td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Priority</td>
                    <td style="padding:8px 0;">
                      <span style="background:{priority_color}22;color:{priority_color};border:1px solid {priority_color}44;padding:2px 10px;border-radius:4px;font-size:11px;font-weight:700;text-transform:uppercase;">{priority}</span>
                    </td>
                  </tr>
                  {attachment_note}
                </table>
                
                <!-- Description -->
                <div style="margin-top:16px;padding:16px;background:#1e293b;border-radius:8px;border-left:3px solid #0891b2;">
                  <p style="margin:0;color:#cbd5e1;font-size:13px;line-height:1.6;">{complaint_description}</p>
                </div>
              </div>
              
              <p style="color:#64748b;font-size:12px;text-align:center;margin:0;">
                Please log in to the NSCET Portal to view details and respond.<br/>
                This is an automated message. Do not reply to this email.
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background:#0f172a;padding:16px;text-align:center;border-top:1px solid #1e293b;">
              <p style="margin:0;color:#475569;font-size:11px;">NSCET Portal &mdash; Nadar Saraswathi College of Engineering &amp; Technology</p>
            </div>
          </div>
        </body>
        </html>
        """

        msg.attach(MIMEText(html, "html"))

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.sendmail(SMTP_EMAIL, admin_email, msg.as_string())

        print(f"[EMAIL] Notification sent to {admin_email}")

    except Exception as e:
        print(f"[EMAIL] Failed to send email: {e}")
