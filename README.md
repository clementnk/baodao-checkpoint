# 寶島關口 · Cửa Khẩu Bảo Đảo

Game web học **tiếng Trung phồn thể Đài Loan** theo giáo trình **當代中文課程 (A Course in Contemporary Chinese)** Quyển 1–2. Người chơi làm nhân viên cửa khẩu: đọc tên khách bằng chữ Hán, đối chiếu giấy tờ, sắp xếp câu để thẩm vấn, đóng dấu chấp thuận/từ chối.

Thiết kế cho điện thoại (iPhone 13 – 390×844, Honor Play – 360×780), chạy trực tiếp trên GitHub Pages, không cần cài đặt. Có thể "Thêm vào màn hình chính" để chơi như ứng dụng, và chơi offline sau lần mở đầu tiên.

## Nội dung

| | |
|---|---|
| 30 ngày chơi | Ngày 1–15 = Quyển 1 (bài 1–15), ngày 16–30 = Quyển 2 (bài 1–15) |
| 956 từ vựng | chữ phồn thể, pinyin theo cách đọc Đài Loan, nghĩa tiếng Việt, ghi rõ bài |
| 137 điểm ngữ pháp | giải thích tiếng Việt và câu ví dụ, tự nhận diện trong câu khi dùng phiên dịch viên |
| Báo sáng mỗi ngày | 4 tiêu đề dùng từ của các bài trước và từ mới của bài hôm nay (từ mới được tô vàng) |

## Cơ chế (theo file Brief.xlsx)

- **UI-01** Màn hình chính pixel retro tông trầm theo thể loại game kiểm tra giấy tờ: sân cửa khẩu nhìn từ trên xuống với hàng người đang xếp hàng, nhạc nền ngũ cung (tạo bằng WebAudio). Các nút: Chơi tiếp, Chọn ngày, Vô tận, Cài đặt.
- **Trạm gác**: phía trên là sân cửa khẩu (người được duyệt đi qua cổng, bị từ chối quay về, bị tạm giữ thì bảo vệ dẫn đi; trời tối dần theo số khách đã xử lý), giữa là cửa sổ với bảng tên đèn LED và bản ghi hội thoại in từng chữ, dưới là bàn gỗ: giấy tờ trượt ra từ khe quầy, khay con dấu trượt ra từ mép phải, con dấu đập xuống hộ chiếu. Mọi chuyển động chạy theo khung hình như game pixel; tự tắt khi máy bật chế độ giảm chuyển động.
- **Thanh dưới** gom mọi thao tác ở tầm ngón cái: 檢查 · 翻譯 · 印章 và nút chính 下一位 / 交還. Các công cụ 審問, 掃描/指紋, 拘留 chỉ hiện khi dùng được. Sổ quy định mở bằng nút 規則 trên cùng. Tiêu đề, nút, nhãn dùng font pixel; đoạn giải thích dài dùng font thường cho dễ đọc.
- **UI-02** Báo sáng 寶島日報 + thông báo quy định mới.
- **UI-03** Cửa sổ chỉ hiện **tên khách bằng chữ phồn thể**, không có chân dung. Lỗi "tên không khớp" dùng các cặp chữ dễ nhầm (王/玉, 天/夫, 明/朋…).
- **UI-04** Bàn làm việc, kéo thả giấy tờ.
- **UI-05** Không có đồng hồ, chỉ hiện số ngày.
- **UI-06 / CN-07** Ngăn kéo bên phải: quy định (tăng dần theo ngày), bản ghi hội thoại, từ mới, ngữ pháp, sổ tay, cùng **phiên dịch viên** 🈯: chọn chữ → xem pinyin, nghĩa, nghĩa cả câu, cấu trúc câu → lưu vào sổ tay.
- **UI-07** Con dấu 准予入境 / 拒絕入境, từ ngày 16 thêm dấu lý do.
- **UI-08** Máy in phiếu phạt (2 lần đầu cảnh cáo, từ lần 3 phạt 5 đồng). Từ vựng trong phiếu phạt lưu được vào sổ tay.
- **UI-09 / CN-11** Sự kiện khẩn cấp hài hước (bồ câu cướp cơm hộp, các cô nhảy múa, khỉ lấy con dấu…). Công cụ: cửa sắt, máy bắn dép lê, pháo trân châu, hát.
- **UI-10 / CN-02 / CN-03** Chế độ soi: chạm 2 ô (giấy tờ, lời khách nói, quy định) để tìm điểm mâu thuẫn.
- **UI-11** Bản ghi hội thoại bằng tiếng Trung phồn thể.
- **UI-12 / CN-09** Tổng kết cuối ngày: số từ mới đã gặp, từ đã tra hoặc sai, lỗi hay gặp kèm gợi ý ôn tập; lương 5 đồng/người, thưởng khi đúng cả 10 người; ngày không lỗi được tặng sticker.
- **UI-13** Hội bí mật 芋圓會 (thư mật mã + thẻ đục lỗ) và **20 kết thúc** hài hước. Sổ tay được giữ lại khi chơi lại.
- **CN-01** 10 khách mỗi ngày.
- **CN-04** Máy quét cơ thể hiện tên bộ phận cơ thể bằng chữ Hán (頭, 手, 肚子, 背, 腿, 腳) và đồ vật giấu bên trong.
- **CN-05** Đối chiếu vân tay với danh sách truy nã.
- **CN-06** Thẩm vấn bằng cách **sắp xếp thẻ chữ thành câu hỏi**.
- **CN-08** Tịch thu hộ chiếu theo lệnh, kèm các lệnh tịch thu tào lao (ô, đậu phụ thối, micro…).
- **CN-10** Hối lộ và van xin hài hước (bánh dứa, trà sữa, "con chó của tôi không biết tiếng Trung"…).
- **CN-12** Cửa hàng: đồ trang trí (mèo thần tài, gấu đen, xoài biết nhảy…), kính pinyin, con dấu nhanh, trợ lý 阿財 (gợi ý nhưng không phải lúc nào cũng đúng).

## Cấu trúc

```
index.html            giao diện
css/style.css         bố cục, tối ưu cho điện thoại
css/theme.css         giao diện pixel tông trầm, chất liệu và chuyển động
js/data/lessons-b1.js dữ liệu Quyển 1 (từ vựng, ngữ pháp, báo, câu thoại)
js/data/lessons-b2.js dữ liệu Quyển 2
js/data/content.js    quốc gia, mẫu hội thoại, sự kiện, kết thúc, cửa hàng, từ điển trong game
js/data/dict-fallback.js  từ điển dự phòng (CC-CEDICT) cho chữ ngoài danh sách
js/zh.js              tách từ, hiển thị chữ chọn được, phiên dịch viên, sổ tay
js/audio.js           nhạc nền và hiệu ứng âm thanh
js/scene.js           sân cửa khẩu nhìn từ trên xuống (canvas pixel)
js/game.js            toàn bộ luồng game
tools/build_dict.py   tạo lại dict-fallback.js
```

Muốn thêm Quyển 3 trở đi: tạo `js/data/lessons-b3.js` cùng định dạng và nhúng vào `index.html`. Ngày chơi được sinh theo thứ tự bài trong `LESSONS`.

## Chạy trên máy

```
python -m http.server 8000
# mở http://localhost:8000
```

## Bản quyền và nguồn

- Từ vựng và ngữ pháp bám theo giáo trình 當代中文課程 (Trung tâm Hoa ngữ ĐH Sư phạm Đài Loan). Câu ví dụ, tin tức và hội thoại trong game là nội dung tự viết. Trò chơi dùng cho mục đích học tập, phi thương mại.
- Font pixel: [俐方體11號 Cubic 11](https://github.com/ACh-K/Cubic-11) và [VT323](https://fonts.google.com/specimen/VT323) (SIL OFL). Có tùy chọn "Font dễ đọc" trong Cài đặt.
- Từ điển dự phòng: [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) (CC BY-SA 4.0).
- Cơ chế gameplay lấy cảm hứng từ thể loại "kiểm tra giấy tờ". Bối cảnh, nhân vật, hình ảnh và âm nhạc là sáng tác mới.
