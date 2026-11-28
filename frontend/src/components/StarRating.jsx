export default function StarRating({ value, onChange, disabled }) {
  return (
    <fieldset className="stars" disabled={disabled}>
      <legend className="stars-legend">Rating</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <label key={star} className={star <= value ? 'star star-on' : 'star'}>
          <input
            type="radio"
            name="rating"
            value={star}
            checked={value === star}
            onChange={() => onChange(star)}
          />
          <span aria-hidden="true">★</span>
          <span className="visually-hidden">{star} star{star === 1 ? '' : 's'}</span>
        </label>
      ))}
    </fieldset>
  )
}
