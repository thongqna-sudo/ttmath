V9 - End-to-End Reliability (partial upgrade)
Based on V8; existing IDs and storage keys retained. Existing sessions without expiry require login again. New session lifetime: 12 hours, local only. Connected student login fails closed if account lookup fails. ClassNet.open checks current account, class roster/join, assignment and deadline, fetches latest topic and caps initial timer. Other entry points and draft recovery not fully secured; grouped classes may need testing. No Firebase rules deployed. Local result persistence remains the retry queue; reconnect marks sync dirty. Server lookup verifies existence of attempt ID, not payload integrity or teacher receipt. No new attempt limit or multi-device locking. Teacher status panel includes local result IDs and manual remote lookup. No end-to-end browser validation: Chromium navigation blocked. Tests use actual extracted functions with mocked dependencies; scoring tests cover one mixed exam and blank answers. Do not use for high-stakes exams without staging validation. Existing V8 backup and other features retained. See tests/results-v9.txt and browser-v9-results.txt.


V9.1 - Simple & Reliable Submission
- Sau khi nộp bài, lưu đầy đủ bản ghi kết quả và chi tiết bài làm lên Firebase qua CloudSync.
- Nếu mất mạng, giữ kết quả cục bộ làm hàng đợi bền vững; tự gửi lại khi online / khi CloudSync khởi động.
- Không cắt bỏ trường detail khi gửi beacon; gói lớn được chuyển cho luồng PATCH đồng bộ thông thường.
- Chỉ hiển thị 'Đã lưu lên hệ thống' sau khi PATCH thành công và metadata hash khớp.
- Không yêu cầu giáo viên xác nhận đã nhận bài; Dashboard giáo viên nhận kết quả qua luồng pull hiện có.
- Giới hạn: chưa kiểm thử Firebase thật hoặc trình duyệt thật trong môi trường này.
