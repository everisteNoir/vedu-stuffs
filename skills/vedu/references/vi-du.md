<!-- Sinh tự động từ js/*.js của vedu-stuffs v1.0.1 · VB 2026-12-31. Đừng sửa tay. -->
Ví dụ kiểu Gọn, bảng hai cột.

````markdown
---
truong: THPT …
to: Toán
giaovien: …
bai: Dấu của tam thức bậc hai
lop: 10
sotiet: 2
bosach: Kết nối tri thức với cuộc sống
kieu: gon
trinhbay: bang
vedu: v1.0.1 · VB 2026-12-31
---
# I. MỤC TIÊU
## 1. Kiến thức
- Giải thích được định lí về dấu của tam thức bậc hai từ việc quan sát đồ thị.
- Giải được bất phương trình bậc hai.
- Vận dụng được bất phương trình bậc hai vào bài toán xe qua hầm có dạng parabol.
## 2. Năng lực toán học
- Tư duy và lập luận toán học: suy ra được dấu của $f(x)$ từ vị trí của đồ thị so với trục hoành.
- Mô hình hoá toán học: đưa được điều kiện xe qua hầm về bất phương trình bậc hai.
# II. TIẾN TRÌNH DẠY HỌC
## Hoạt động 1: Mở đầu (8 phút)
### a) Mục tiêu
Viết được điều kiện "độ cao của hầm lớn hơn 3 m" thành một bất phương trình bậc hai.
### b) Nội dung
Một hầm có mặt cắt dạng parabol. Tại vị trí cách tim đường $x$ (m), độ cao của hầm là $h(x)=-\frac{1}{2}x^2+5$ (m). Ở những vị trí nào độ cao của hầm lớn hơn 3 m?
### c) Sản phẩm
Cần tìm $x$ để $-\frac{1}{2}x^2+5>3$, tức là $-\frac{1}{2}x^2+2>0$.

Đồ thị $y=-\frac{1}{2}x^2+2$ nằm phía trên trục hoành khi $-2<x<2$. Vậy các vị trí cách tim đường dưới 2 m có độ cao trên 3 m.

[Hình: parabol $y=-\frac{1}{2}x^2+2$ cắt trục hoành tại $-2$ và $2$, tô đậm phần phía trên trục hoành]
### d) Tổ chức thực hiện
Cá nhân, 4 phút: lập bất phương trình rồi đọc kết quả trên đồ thị.

Chốt vấn đề: muốn giải bất phương trình bậc hai mà không cần vẽ hình thì cần quy luật về dấu của $ax^2+bx+c$.
## Hoạt động 2: Định lí về dấu của tam thức bậc hai (25 phút)
### a) Mục tiêu
Giải thích được định lí về dấu từ đồ thị trong ba trường hợp của $\Delta$.
### b) Nội dung
Cho ba tam thức:

1) $f(x)=x^2-4x+3$
2) $g(x)=x^2-2x+1$
3) $h(x)=x^2+x+1$

Với mỗi tam thức: tính $\Delta$, vẽ phác đồ thị, cho biết giá trị của tam thức dương, âm, bằng 0 khi nào.
### c) Sản phẩm
1) $\Delta=4>0$, nghiệm $1$ và $3$. $f(x)>0$ khi $x<1$ hoặc $x>3$; $f(x)<0$ khi $1<x<3$.

```xetdau
x: -\infty | 1 | 3 | +\infty
f(x): + | 0 | - | 0 | +
```

2) $\Delta=0$, nghiệm kép $x=1$. $g(x)>0$ với mọi $x\ne 1$; $g(1)=0$.
3) $\Delta=-3<0$, vô nghiệm. $h(x)>0$ với mọi $x\in\mathbb{R}$.

**Định lí.** Cho tam thức bậc hai $f(x)=ax^2+bx+c$ ($a\ne 0$), $\Delta=b^2-4ac$.

- Nếu $\Delta<0$ thì $f(x)$ cùng dấu với $a$ với mọi $x\in\mathbb{R}$.
- Nếu $\Delta=0$ thì $f(x)$ cùng dấu với $a$ với mọi $x\ne-\frac{b}{2a}$ và $f\left(-\frac{b}{2a}\right)=0$.
- Nếu $\Delta>0$ thì $f(x)$ có hai nghiệm $x_1<x_2$; $f(x)$ cùng dấu với $a$ khi $x<x_1$ hoặc $x>x_2$; $f(x)$ trái dấu với $a$ khi $x_1<x<x_2$.
### d) Tổ chức thực hiện
Nhóm đôi, 10 phút, mỗi nhóm làm cả ba câu.

Ba học sinh lên bảng, mỗi em một câu; lớp đối chiếu vị trí đồ thị với bảng dấu.

Đổi $a$ thành số âm: hỏi dấu thay đổi thế nào, từ đó phát biểu định lí theo "cùng dấu, trái dấu với $a$".
## Hoạt động 3: Bất phương trình bậc hai (12 phút)
### a) Mục tiêu
Giải được bất phương trình bậc hai bằng bảng xét dấu.
### b) Nội dung
**Ví dụ.** Giải bất phương trình $-x^2+3x-2\ge 0$.
### c) Sản phẩm
Tam thức $f(x)=-x^2+3x-2$ có $a=-1<0$ và hai nghiệm $x_1=1$, $x_2=2$.

```xetdau
x: -\infty | 1 | 2 | +\infty
f(x): - | 0 | + | 0 | -
```

Tập nghiệm $S=[1;2]$.

**Cách giải.** Đưa về dạng $f(x)>0$ (hoặc $\ge$, $<$, $\le$), tìm nghiệm của $f(x)$, lập bảng xét dấu rồi đọc tập nghiệm.
### d) Tổ chức thực hiện
Cá nhân, 5 phút.

Lưu ý dấu $\ge$ nên lấy cả hai nghiệm. (Hết tiết 1)
## Hoạt động 4: Luyện tập (30 phút)
### a) Mục tiêu
Xét được dấu của tam thức bậc hai; giải được bất phương trình bậc hai; tìm được $m$ để một tam thức luôn dương.
### b) Nội dung
1) Xét dấu $f(x)=2x^2-5x+2$ và $g(x)=-x^2+6x-9$.
2) Giải các bất phương trình $x^2-5x+6>0$ và $3x^2+x+5\le 0$.
3) Tìm $m$ để $x^2-2mx+m+2>0$ với mọi $x\in\mathbb{R}$.
### c) Sản phẩm
1) $f(x)$ có $\Delta=9$, nghiệm $\frac{1}{2}$ và $2$: $f(x)>0$ khi $x<\frac{1}{2}$ hoặc $x>2$; $f(x)<0$ khi $\frac{1}{2}<x<2$. $g(x)$ có $\Delta=0$, nghiệm kép $3$: $g(x)<0$ với mọi $x\ne 3$, $g(3)=0$.
2) $x^2-5x+6>0$ có $S=(-\infty;2)\cup(3;+\infty)$. Với $3x^2+x+5$: $\Delta=-59<0$ và $a=3>0$ nên biểu thức luôn dương, do đó $S=\varnothing$.
3) Vì $a=1>0$ nên điều kiện là $\Delta'<0$:
$$m^2-(m+2)<0 \Leftrightarrow m^2-m-2<0 \Leftrightarrow -1<m<2.$$
### d) Tổ chức thực hiện
Câu 1 và 2 làm cá nhân 15 phút; câu 3 nhóm đôi 7 phút.

Bốn học sinh lên bảng câu 1, 2; một nhóm trình bày câu 3.

Chốt câu 3: tam thức luôn dương khi và chỉ khi $a>0$ và $\Delta<0$.
## Hoạt động 5: Vận dụng (15 phút)
### a) Mục tiêu
Vận dụng được bất phương trình bậc hai để kiểm tra một xe có qua được hầm hay không.
### b) Nội dung
Vẫn với hầm ở Hoạt động 1, một xe tải rộng $2{,}4$ m, cao 4 m đi đúng giữa đường. Xe có qua được hầm không?
### c) Sản phẩm
Xe chiếm các vị trí $-1{,}2\le x\le 1{,}2$. Cần $h(x)>4$ tại mọi vị trí đó.

$$-\frac{1}{2}x^2+5>4 \Leftrightarrow x^2-2<0 \Leftrightarrow -\sqrt{2}<x<\sqrt{2}.$$

Vì $\sqrt{2}\approx 1{,}41>1{,}2$ nên đoạn $[-1{,}2;1{,}2]$ nằm trong khoảng nghiệm. Xe qua được.
### d) Tổ chức thực hiện
Nhóm bốn, 8 phút.

Chốt: chỉ cần kiểm tra ở mép xe $x=1{,}2$ vì độ cao giảm dần khi ra xa tim đường. Giao về nhà: xe rộng 3 m thì cao tối đa bao nhiêu? (Đáp số: phải thấp hơn $h(1{,}5)=3{,}875$ m.)
````
