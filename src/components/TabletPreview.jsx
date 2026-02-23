import PropTypes from 'prop-types'

const TabletPreview = ({ tokens }) => {
  return (
    <div className="tablet">
      <div className="tablet__surface">
        {tokens.length === 0 ? (
          <p className="tablet__placeholder">Your cuneiform tablet will appear here.</p>
        ) : (
          tokens.map((token, index) => (
            <div className="tablet__line" key={`${token.transliteration}-${index}`}>
              <span className="tablet__sign">{token.sign}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

TabletPreview.propTypes = {
  tokens: PropTypes.arrayOf(
    PropTypes.shape({
      transliteration: PropTypes.string.isRequired,
      sign: PropTypes.string.isRequired,
    }),
  ).isRequired,
}

export default TabletPreview