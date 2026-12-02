import requests

# กำหนด Base URL ของ Pi Platform API v2
BASE_URL = "https://api.minepi.com/v2"

def get_user_info(access_token):
    """
    ดึงข้อมูลโปรไฟล์ของ Pioneer (User) ที่ล็อกอินเข้าใช้งานแอปพลิเคชัน
    Endpoint: /me
    """
    url = f"{BASE_URL}/me"
    headers = {
        "Authorization": f"Bearer {access_token}"  # ใช้ Bearer Token ที่ได้จาก User
    }
    
    try:
        response = requests.get(url, headers=headers)
        
        # ตรวจสอบสถานะการเชื่อมต่อ (200 OK)
        if response.status_code == 200:
            user_data = response.json()
            print("--- ข้อมูลผู้ใช้งานสำเร็จ ---")
            return user_data
        else:
            print(f"เกิดข้อผิดพลาด: {response.status_code}")
            return response.json()
            
    except requests.exceptions.RequestException as e:
        return f"ไม่สามารถเชื่อมต่อกับ API ได้: {e}"


def check_payment_status(server_api_key, payment_id):
    """
    ตรวจสอบรายละเอียดและสถานะของรายการชำระเงิน (Payment Lifecycle)
    Endpoint: /payments/{payment_id}
    """
    url = f"{BASE_URL}/payments/{payment_id}"
    headers = {
        "Authorization": f"Key {server_api_key}"  # ใช้ Server API Key ของแอปเรา
    }
    
    try:
        response = requests.get(url, headers=headers)
        
        if response.status_code == 200:
            payment_data = response.json()
            print("--- ข้อมูลการชำระเงินสำเร็จ ---")
            return payment_data
        else:
            print(f"เกิดข้อผิดพลาด: {response.status_code}")
            return response.json()
            
    except requests.exceptions.RequestException as e:
        return f"ไม่สามารถเชื่อมต่อกับ API ได้: {e}"


# ==========================================
# 🚀 ตัวอย่างการเรียกใช้งาน (Example Usage)
# ==========================================
if __name__ == "__main__":
    
    # 1. ทดสอบดึงข้อมูล User (ต้องเปลี่ยนค่า Token เป็นของจริงที่ได้จาก Frontend)
    USER_ACCESS_TOKEN = "YOUR_PIONEER_ACCESS_TOKEN" 
    # user_info = get_user_info(USER_ACCESS_TOKEN)
    # print(user_info)
    
    print("\n----------------------------------------\n")
    
    # 2. ทดสอบดึงข้อมูลสถานะการจ่ายเงิน (ต้องเปลี่ยน Key และ ID เป็นของจริง)
    MY_SERVER_API_KEY = "YOUR_SERVER_API_KEY"
    TARGET_PAYMENT_ID = "YOUR_PAYMENT_ID"
    # payment_status = check_payment_status(MY_SERVER_API_KEY, TARGET_PAYMENT_ID)
    # print(payment_status)
