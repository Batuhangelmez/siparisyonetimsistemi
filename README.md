# Sipariş ve Stok Yönetim Sistemi

Bu proje, Node.js ve Express.js kullanılarak geliştirilmiş, katı MVC (Model-View-Controller) mimarisine uygun bir RESTful API projesidir. Öğrencilerin gerçekçi bir iş problemi üzerinden backend geliştirme becerilerini pekiştirmeyi amaçlamaktadır.

## 📌 Proje Amacı ve Senaryo

Bir e-ticaret platformunun "Sipariş ve Stok Yönetim Sistemi" simüle edilmiştir. 
Sistemde **Kullanıcılar (User)**, **Ürünler (Product)** ve **Siparişler (Order)** bulunmaktadır.

Temel iş akışı:
1.  Yönetici ürünleri ekler ve stok girer.
2.  Kullanıcılar sipariş oluşturur.
3.  Sipariş oluşturulurken stok kontrolü yapılır.
4.  Stok düşülür ve sipariş kaydedilir.

## 🚀 Nasıl Çalıştırılır?

Bu proje, **"Zero-Config" (Sıfır Ayar)** prensibiyle tasarlanmıştır. Bilgisayarınızda MongoDB kurulu olsa da olmasa da çalışır.

1.  **Bağımlılıkları Yükle:**
    ```bash
    npm install
    ```

2.  **Uygulamayı Başlat:**
    ```bash
    npm run dev
    ```

3.  **Arayüzü Aç:**
    Tarayıcınızda `http://localhost:3000` adresine giderek **Yönetim Paneli**'ne erişin.

### 🗄️ Veritabanı Modları

Proje akıllı veritabanı bağlantısı kullanır:

1.  **Kalıcı Mod (Önerilen):** Bilgisayarınızda MongoDB kuruluysa veya bir Cloud URL'iniz varsa, `.env` dosyasındaki `MONGO_URI` adresine bağlanmaya çalışır. Bağlantı başarılı olursa verileriniz kalıcı olur.
2.  **Demo Modu (Fallback):** Eğer MongoDB bağlantısı başarısız olursa (veya kurulu değilse), otomatik olarak **MongoDB Memory Server** devreye girer. Proje hemen çalışır, ancak sunucuyu kapattığınızda veriler silinir. Bu mod, hızlı testler ve incelemeler için idealdir.


## 🛠️ Kullanılan Teknolojiler

-   **Node.js**: Çalışma zamanı ortamı
-   **Express.js**: Web sunucu çatısı
-   **MongoDB & Mongoose**: Veritabanı ve ODM
-   **dotenv**: Ortam değişkenleri yönetimi
-   **MVC Mimarisi**: Model-View-Controller tasarım kalıbı

## 📡 API Endpoint Listesi

| Metot  | Endpoint           | Açıklama                     |
| :----- | :----------------- | :--------------------------- |
| **User** |                    |                              |
| GET    | `/api/users`       | Tüm kullanıcıları listeler   |
| GET    | `/api/users/:id`   | Tek bir kullanıcıyı getirir  |
| POST   | `/api/users`       | Yeni kullanıcı oluşturur     |
| PUT    | `/api/users/:id`   | Kullanıcı bilgilerini günceller|
| DELETE | `/api/users/:id`   | Kullanıcıyı siler            |
| **Product** |                 |                              |
| GET    | `/api/products`    | Tüm ürünleri listeler        |
| GET    | `/api/products/:id`| Tek bir ürünü getirir        |
| POST   | `/api/products`    | Yeni ürün ekler              |
| PUT    | `/api/products/:id`| Ürünü günceller              |
| DELETE | `/api/products/:id`| Ürünü siler                  |
| **Order** |                   |                              |
| GET    | `/api/orders`      | Tüm siparişleri listeler     |
| GET    | `/api/orders/:id`  | Tek bir siparişi getirir     |
| POST   | `/api/orders`      | **Sipariş oluşturur** (Stok kontrolü yapılır) |
| PUT    | `/api/orders/:id`  | Sipariş durumunu günceller   |
| DELETE | `/api/orders/:id`  | Siparişi siler (**Tamamlanmışsa silinemez**) |

## ⚖️ İş Kuralları

1.  **Stok Kontrolü**: Bir sipariş oluşturulurken, istenen ürün miktarı stoktakinden fazlaysa sipariş reddedilir (`400 Bad Request`).
2.  **Sipariş Silme Koruması**: Durumu `completed` (tamamlandı) olan siparişler silinemez. Sadece iptal edilmiş veya beklemedeki siparişler silinebilir.

## 📊 ER Diyagramı

Aşağıdaki diyagram User, Product ve Order varlıkları arasındaki ilişkiyi gösterir.
User 'creates' Order, Order 'contains' Product.

```mermaid
erDiagram
    User ||--o{ Order : places
    Product ||--o{ Order : contains
    
    User {
        ObjectId _id PK
        String name
        String email
        String role 
    }

    Product {
        ObjectId _id PK
        String name
        Number price
        Number stock
    }

    Order {
        ObjectId _id PK
        Number quantity
        Number totalPrice
        String status
    }
```

*Not: Diyagramın görsel hali `ER_Diagram.mmd` dosyasında da mevcuttur.*

## 📁 Klasör Yapısı

```
/controllers  -> İş mantığı (Business Logic)
/db           -> Veritabanı bağlantısı ve Modeller
/middlewares  -> Ara katman yazılımları (Error handler vb.)
/routers      -> Yönlendirme tanımları (Endpoints)
/utils        -> Yardımcı fonksiyonlar
app.js        -> Ana uygulama dosyası
```
