import axios from "axios";
import { CheckCircle2, Database, FileText, Sparkles, X } from "lucide-react";
import { useState } from "react";

export default function ProductDrawer({ product, onClose }) {
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const [cardNumber, setCardNumber] = useState("");
  const [paymentDonePopUp, setpaymentDonePopUp] = useState(false);



  const payFunction = async () => {
  try {
    const api = "http://localhost:8081/payment";

    const response = await axios.put(api, {
      amount: product.price,
      productName:product.name
    });

    console.log("Payment Success:", response.data);
    setpaymentDonePopUp(true);
    setTimeout(() => {
      setpaymentDonePopUp(false)
    }, 1000);
  } catch (error) {
    console.error("Payment Failed:", error);
  }
};

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" onClick={(event) => event.stopPropagation()}>
        <button className="drawer-close" onClick={onClose} aria-label="Close product detail">
          <X size={20} />
        </button>

        <span className="drawer-kicker"><Sparkles size={15} /> {product.sku}</span>
        <h2>{product.name}</h2>
        <p className="drawer-summary">{product.story?.headline || product.attributes}</p>

        <div className="price-row">
          <strong>{formatter.format(product.price)}</strong>
          <span><CheckCircle2 size={16} /> {product.stockQuantity} units available</span>
        </div>

        <div className="">
          <input
          onChange={(e)=>{setCardNumber(e.target.value)}}
           type="number" placeholder="ENTER CARD NUMBER"/>
          <button onClick={payFunction}>PAY{product.price}</button>
        </div>

        {
          paymentDonePopUp &&<div>
          <h1>PAYMENT DONE</h1>
        </div>
        }

        <section className="detail-section drawer-kicker">
          <h3><Database size={17} /> PostgreSQL Core Data</h3>
          <dl>
            <dt>Category</dt><dd>{product.category?.name}</dd>
            <dt>Brand</dt><dd>{product.brand}</dd>
            <dt>Rating</dt><dd>{product.rating}</dd>
            <dt>Attributes</dt><dd>{product.attributes}</dd>
          </dl>
        </section>

        <section className="detail-section">
          <h3><FileText size={17} /> MongoDB Discovery Data</h3>
          <p>{product.story?.longDescription || "Loading product story from taskservices..."}</p>
          <div className="use-case-list">
            {(product.story?.useCases || []).map((item) => <span key={item}>{item}</span>)}
          </div>
        </section>
      </aside>
    </div>
  );
}
