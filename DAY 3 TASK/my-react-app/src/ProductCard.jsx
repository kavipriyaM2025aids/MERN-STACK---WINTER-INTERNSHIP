function ProductCard({ name , age, img, stockstatus }) {
    return (
        <>
            <div className="div">Hi</div>
            <div className="hi">
                This is my first React application.
            </div>
            <h1>{name}</h1>
            <h2>{age}</h2>
            <img src={img} alt="Product"  width="500" height="500"/>
            <h3>{stockstatus}</h3>
        </>
    );
}
export default ProductCard;