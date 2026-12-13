import { useState } from 'react'

const colors = {
  navy: '#19283D',
  burgundy: '#702D40',
  gold: '#C5A477',
  cream: '#FAF8F5',
  border: '#E8E1DA',
  muted: '#777777',
}

const initialValues = {
  tuition: '',
  living: '',
  travel: '',
  other: '',
  tuitionCoverage: 0,
  stipend: '',
  additionalFunding: '',
}

const styles = {
  container: {
    background: colors.cream,
    border: `1px solid ${colors.border}`,
    borderRadius: '20px',
    padding: 'clamp(18px, 3vw, 32px)',
    marginTop: '24px',
  },

  eyebrow: {
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '2px',
    color: colors.burgundy,
    marginBottom: '12px',
  },

  heading: {
    fontSize: 'clamp(26px, 3vw, 36px)',
    fontFamily: 'Georgia, serif',
    color: colors.navy,
    margin: '0 0 12px',
    fontWeight: 500,
  },

  description: {
    color: colors.muted,
    fontSize: '14px',
    lineHeight: 1.8,
    maxWidth: '650px',
    marginBottom: '28px',
  },

  grid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
    gap: '22px',
  },

  card: {
    background: '#FFFFFF',
    border: `1px solid ${colors.border}`,
    borderRadius: '16px',
    padding: '24px',
    minWidth: 0,
  },

  cardHeading: {
    fontSize: '19px',
    fontWeight: 700,
    color: colors.navy,
    margin: '0 0 8px',
  },

  cardDescription: {
    fontSize: '13px',
    lineHeight: 1.6,
    color: colors.muted,
    marginBottom: '24px',
  },

  field: {
    marginBottom: '20px',
  },

  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: colors.navy,
    marginBottom: '8px',
  },

  inputWrapper: {
    display: 'flex',
    alignItems: 'center',
    background: colors.cream,
    border: `1px solid ${colors.border}`,
    borderRadius: '9px',
    overflow: 'hidden',
  },

  currency: {
    padding: '12px 14px',
    color: colors.burgundy,
    fontWeight: 700,
    fontSize: '13px',
    borderRight: `1px solid ${colors.border}`,
  },

  input: {
    width: '100%',
    minWidth: 0,
    padding: '12px',
    border: 'none',
    background: 'transparent',
    fontSize: '14px',
    color: colors.navy,
    fontFamily: 'inherit',
  },

  helper: {
    fontSize: '11px',
    color: colors.muted,
    marginTop: '6px',
    lineHeight: 1.5,
  },

  overview: {
    background: colors.navy,
    color: '#FFFFFF',
    padding: 'clamp(20px, 3vw, 32px)',
    borderRadius: '16px',
    marginTop: '24px',
  },

  overviewGrid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
    marginTop: '24px',
    marginBottom: '28px',
  },

  metric: {
    padding: '18px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.10)',
    borderRadius: '12px',
  },

  metricLabel: {
    fontSize: '12px',
    color: '#D5DCE5',
    marginBottom: '10px',
  },

  metricValue: {
    fontSize: 'clamp(22px, 3vw, 30px)',
    fontWeight: 700,
    overflowWrap: 'anywhere',
  },

  progressTrack: {
    height: '12px',
    background: 'rgba(255,255,255,0.15)',
    borderRadius: '20px',
    overflow: 'hidden',
  },

  breakdownRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    padding: '13px 0',
    borderBottom: `1px solid ${colors.border}`,
    fontSize: '13px',
    color: colors.navy,
  },

  resetButton: {
    padding: '11px 20px',
    background: '#FFFFFF',
    color: colors.burgundy,
    border: `1px solid ${colors.burgundy}`,
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 600,
    fontFamily: 'inherit',
    fontSize: '13px',
  },
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function getAmount(value) {
  const number = Number(value)

  return Number.isFinite(number)
    ? Math.max(0, number)
    : 0
}

function MoneyInput({
  label,
  value,
  onChange,
  placeholder,
  helper,
}) {
  return (
    <div style={styles.field}>
      <label>
        <span style={styles.label}>
          {label}
        </span>

        <span style={styles.inputWrapper}>
          <span style={styles.currency}>
            USD
          </span>

          <input
            type="number"
            min="0"
            step="0.01"
            value={value}
            placeholder={placeholder}
            style={styles.input}
            onChange={(event) => {
              const nextValue = event.target.value

              if (
                nextValue === '' ||
                (
                  Number.isFinite(Number(nextValue)) &&
                  Number(nextValue) >= 0
                )
              ) {
                onChange(nextValue)
              }
            }}
          />
        </span>
      </label>

      {helper && (
        <div style={styles.helper}>
          {helper}
        </div>
      )}
    </div>
  )
}

function BreakdownRow({
  label,
  amount,
  highlight = false,
}) {
  return (
    <div style={styles.breakdownRow}>
      <span>{label}</span>

      <strong
        style={{
          color: highlight
            ? colors.burgundy
            : colors.navy,
          textAlign: 'right',
          overflowWrap: 'anywhere',
        }}
      >
        {formatMoney(amount)}
      </strong>
    </div>
  )
}

function Metric({
  label,
  amount,
  highlight = false,
}) {
  return (
    <div style={styles.metric}>
      <div style={styles.metricLabel}>
        {label}
      </div>

      <div
        style={{
          ...styles.metricValue,
          color: highlight
            ? colors.gold
            : '#FFFFFF',
        }}
      >
        {formatMoney(amount)}
      </div>
    </div>
  )
}

function FundingCalculator({
  studentProfile = null,
  onEditProfile,
}) {
  const [values, setValues] = useState({
    ...initialValues,
  })

  function updateValue(field, value) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function resetCalculator() {
    setValues({
      ...initialValues,
    })
  }

  const tuition = getAmount(values.tuition)
  const monthlyLiving = getAmount(values.living)
  const travel = getAmount(values.travel)
  const other = getAmount(values.other)

  const tuitionCoverage = Math.min(
    100,
    getAmount(values.tuitionCoverage)
  )

  const monthlyStipend = getAmount(values.stipend)

  const additionalFunding = getAmount(
    values.additionalFunding
  )

  const annualLiving = monthlyLiving * 12

  const totalCost =
    tuition +
    annualLiving +
    travel +
    other

  const tuitionFunding =
    tuition * (tuitionCoverage / 100)

  const annualStipend =
    monthlyStipend * 12

  const totalFunding =
    tuitionFunding +
    annualStipend +
    additionalFunding

  const fundingGap = Math.max(
    0,
    totalCost - totalFunding
  )

  const fundingSurplus = Math.max(
    0,
    totalFunding - totalCost
  )

  const remainingTuition = Math.max(
    0,
    tuition - tuitionFunding
  )

  const coveragePercentage =
    totalCost > 0
      ? Math.min(
          100,
          (totalFunding / totalCost) * 100
        )
      : 0

  const hasCost = totalCost > 0

  const rawBudget = studentProfile?.tuitionBudget

  const hasBudget =
    rawBudget !== undefined &&
    rawBudget !== null &&
    String(rawBudget).trim() !== '' &&
    Number.isFinite(Number(rawBudget)) &&
    Number(rawBudget) >= 0

  const tuitionBudget = hasBudget
    ? Number(rawBudget)
    : 0

  const tuitionWithinBudget =
    remainingTuition <= tuitionBudget

  const tuitionBudgetGap = Math.max(
    0,
    remainingTuition - tuitionBudget
  )

  return (
    <section style={styles.container}>
      <div style={styles.eyebrow}>
        SCHOLARPATH / FINANCIAL PLANNING
      </div>

      <h2 style={styles.heading}>
        Plan your future with confidence.
      </h2>

      <p style={styles.description}>
        Understand the financial requirements of
        studying abroad. Estimate your annual expenses,
        calculate scholarship coverage and identify
        how much additional funding you may need.
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '22px',
        }}
      >
        <span
          style={{
            fontSize: '12px',
            color: colors.burgundy,
            background: '#F1E7E9',
            padding: '8px 14px',
            borderRadius: '20px',
            fontWeight: 600,
          }}
        >
          Annual estimates · All amounts in USD
        </span>

        <button
          type="button"
          style={styles.resetButton}
          onClick={resetCalculator}
        >
          Reset Calculator
        </button>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardHeading}>
            Estimated Expenses
          </h3>

          <p style={styles.cardDescription}>
            Enter the expected costs for one academic
            year at your preferred destination.
          </p>

          <MoneyInput
            label="Annual tuition fees"
            value={values.tuition}
            placeholder="12000"
            onChange={(value) =>
              updateValue('tuition', value)
            }
          />

          <MoneyInput
            label="Monthly living expenses"
            value={values.living}
            placeholder="800"
            helper="Accommodation, food, transport and daily expenses."
            onChange={(value) =>
              updateValue('living', value)
            }
          />

          <MoneyInput
            label="Annual travel expenses"
            value={values.travel}
            placeholder="1000"
            onChange={(value) =>
              updateValue('travel', value)
            }
          />

          <MoneyInput
            label="Other annual expenses"
            value={values.other}
            placeholder="400"
            helper="Visa fees, insurance, books and additional costs."
            onChange={(value) =>
              updateValue('other', value)
            }
          />

          <div
            style={{
              background: colors.cream,
              borderRadius: '10px',
              padding: '16px',
              marginTop: '8px',
            }}
          >
            <div style={styles.label}>
              Estimated annual cost
            </div>

            <strong
              style={{
                fontSize: '25px',
                color: colors.navy,
              }}
            >
              {formatMoney(totalCost)}
            </strong>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardHeading}>
            Scholarship Funding
          </h3>

          <p style={styles.cardDescription}>
            Estimate the financial support offered
            by your scholarship or funding provider.
          </p>

          <div style={styles.field}>
            <label>
              <span style={styles.label}>
                Tuition fee coverage
              </span>

              <span
                style={{
                  display: 'block',
                  fontSize: '32px',
                  fontWeight: 700,
                  color: colors.burgundy,
                  marginBottom: '10px',
                }}
              >
                {tuitionCoverage}%
              </span>

              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={tuitionCoverage}
                onChange={(event) =>
                  updateValue(
                    'tuitionCoverage',
                    Number(event.target.value)
                  )
                }
                style={{
                  width: '100%',
                  accentColor: colors.burgundy,
                  cursor: 'pointer',
                }}
              />
            </label>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: colors.muted,
                marginTop: '5px',
              }}
            >
              <span>No coverage</span>
              <span>Full coverage</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginTop: '14px',
              }}
            >
              {[0, 25, 50, 75, 100].map(
                (percentage) => (
                  <button
                    key={percentage}
                    type="button"
                    aria-pressed={
                      tuitionCoverage === percentage
                    }
                    onClick={() =>
                      updateValue(
                        'tuitionCoverage',
                        percentage
                      )
                    }
                    style={{
                      padding: '7px 12px',
                      borderRadius: '6px',
                      border: `1px solid ${colors.border}`,
                      background:
                        tuitionCoverage === percentage
                          ? colors.burgundy
                          : colors.cream,
                      color:
                        tuitionCoverage === percentage
                          ? '#FFFFFF'
                          : colors.navy,
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    {percentage}%
                  </button>
                )
              )}
            </div>
          </div>

          <MoneyInput
            label="Monthly living allowance"
            value={values.stipend}
            placeholder="500"
            helper="Monthly scholarship stipend or living-cost support."
            onChange={(value) =>
              updateValue('stipend', value)
            }
          />

          <MoneyInput
            label="Other annual funding"
            value={values.additionalFunding}
            placeholder="0"
            helper="Additional grants, travel support or other financial benefits."
            onChange={(value) =>
              updateValue(
                'additionalFunding',
                value
              )
            }
          />

          <div
            style={{
              background: colors.cream,
              borderRadius: '10px',
              padding: '16px',
              marginTop: '8px',
            }}
          >
            <div style={styles.label}>
              Estimated annual funding
            </div>

            <strong
              style={{
                fontSize: '25px',
                color: colors.burgundy,
              }}
            >
              {formatMoney(totalFunding)}
            </strong>
          </div>
        </div>
      </div>

      <div
        style={styles.overview}
        aria-live="polite"
      >
        <div
          style={{
            ...styles.eyebrow,
            color: colors.gold,
          }}
        >
          YOUR FINANCIAL OVERVIEW
        </div>

        <h3
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: '26px',
            fontWeight: 500,
            margin: 0,
            color: '#FFFFFF',
          }}
        >
          Your study-abroad affordability
        </h3>

        <div style={styles.overviewGrid}>
          <Metric
            label="Total annual cost"
            amount={totalCost}
          />

          <Metric
            label="Annual funding"
            amount={totalFunding}
          />

          <Metric
            label="Remaining funding gap"
            amount={fundingGap}
            highlight
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '13px',
            marginBottom: '12px',
          }}
        >
          <span>Estimated funding coverage</span>

          <strong style={{ color: colors.gold }}>
            {coveragePercentage.toFixed(1)}%
          </strong>
        </div>

        <div
          style={styles.progressTrack}
          role="progressbar"
          aria-label="Estimated funding coverage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={coveragePercentage}
        >
          <div
            style={{
              height: '100%',
              width: `${coveragePercentage}%`,
              background: colors.gold,
              borderRadius: '20px',
              transition: 'width 0.4s ease',
            }}
          />
        </div>

        <p
          style={{
            fontSize: '13px',
            lineHeight: 1.7,
            color: '#D5DCE5',
            marginTop: '16px',
            marginBottom: 0,
          }}
        >
          {!hasCost
            ? 'Enter your estimated expenses to calculate your funding requirements.'
            : fundingGap > 0
              ? `You may need approximately ${formatMoney(
                  fundingGap
                )} in additional funding for one academic year.`
              : 'Your entered funding covers your estimated annual expenses.'}
        </p>

        {hasCost && fundingSurplus > 0 && (
          <p
            style={{
              color: colors.gold,
              fontSize: '13px',
              marginTop: '10px',
            }}
          >
            Estimated funding surplus:{' '}
            {formatMoney(fundingSurplus)}
          </p>
        )}
      </div>

      <div
        style={{
          ...styles.grid,
          marginTop: '24px',
        }}
      >
        <div style={styles.card}>
          <h3 style={styles.cardHeading}>
            Annual Cost Breakdown
          </h3>

          <BreakdownRow
            label="Tuition fees"
            amount={tuition}
          />

          <BreakdownRow
            label="Living expenses (12 months)"
            amount={annualLiving}
          />

          <BreakdownRow
            label="Travel expenses"
            amount={travel}
          />

          <BreakdownRow
            label="Other expenses"
            amount={other}
          />

          <BreakdownRow
            label="Total annual cost"
            amount={totalCost}
            highlight
          />
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardHeading}>
            Funding Breakdown
          </h3>

          <BreakdownRow
            label="Tuition fee coverage"
            amount={tuitionFunding}
          />

          <BreakdownRow
            label="Annual living allowance"
            amount={annualStipend}
          />

          <BreakdownRow
            label="Additional financial support"
            amount={additionalFunding}
          />

          <BreakdownRow
            label="Total annual funding"
            amount={totalFunding}
          />

          <BreakdownRow
            label="Remaining funding gap"
            amount={fundingGap}
            highlight
          />
        </div>
      </div>

      <div
        style={{
          ...styles.card,
          marginTop: '24px',
        }}
      >
        <div style={styles.eyebrow}>
          PERSONALIZED BUDGET ASSESSMENT
        </div>

        <h3 style={styles.cardHeading}>
          Does it fit your tuition budget?
        </h3>

        <p style={styles.cardDescription}>
          Compare your remaining annual tuition fees
          with the budget recorded in your academic
          profile.
        </p>

        {hasBudget ? (
          <>
            <div style={styles.grid}>
              <div
                style={{
                  background: colors.cream,
                  padding: '18px',
                  borderRadius: '10px',
                }}
              >
                <div style={styles.label}>
                  Your annual tuition budget
                </div>

                <strong
                  style={{
                    fontSize: '24px',
                    color: colors.navy,
                  }}
                >
                  {formatMoney(tuitionBudget)}
                </strong>
              </div>

              <div
                style={{
                  background: colors.cream,
                  padding: '18px',
                  borderRadius: '10px',
                }}
              >
                <div style={styles.label}>
                  Tuition after scholarship coverage
                </div>

                <strong
                  style={{
                    fontSize: '24px',
                    color: colors.burgundy,
                  }}
                >
                  {formatMoney(remainingTuition)}
                </strong>
              </div>
            </div>

            {String(values.tuition).trim() !== '' ? (
              <div
                style={{
                  marginTop: '18px',
                  padding: '16px',
                  borderRadius: '10px',
                  background: tuitionWithinBudget
                    ? '#EAF3ED'
                    : '#F8E9E9',
                  color: tuitionWithinBudget
                    ? '#356747'
                    : '#963F45',
                  fontSize: '13px',
                  lineHeight: 1.7,
                }}
              >
                <strong>
                  {tuitionWithinBudget
                    ? 'Within your tuition budget'
                    : 'Exceeds your tuition budget'}
                </strong>

                <div>
                  {tuitionWithinBudget
                    ? 'Your remaining tuition fees fit within your stated annual tuition budget.'
                    : `Your remaining tuition fees exceed your annual budget by ${formatMoney(
                        tuitionBudgetGap
                      )}.`}
                </div>
              </div>
            ) : (
              <p style={styles.helper}>
                Enter your annual tuition fees to
                receive a personalized assessment.
              </p>
            )}
          </>
        ) : (
          <div
            style={{
              background: colors.cream,
              padding: '18px',
              borderRadius: '10px',
              color: colors.muted,
              fontSize: '13px',
              lineHeight: 1.7,
            }}
          >
            Add your annual tuition budget to your
            academic profile to receive a personalized
            affordability assessment.
          </div>
        )}

        {typeof onEditProfile === 'function' && (
          <button
            type="button"
            onClick={onEditProfile}
            style={{
              ...styles.resetButton,
              marginTop: '18px',
            }}
          >
            Update Academic Profile
          </button>
        )}
      </div>

      <div
        style={{
          marginTop: '24px',
          padding: '16px 20px',
          borderLeft: `3px solid ${colors.gold}`,
          background: '#F2EDE5',
          borderRadius: '6px',
          fontSize: '12px',
          color: '#79674F',
          lineHeight: 1.8,
        }}
      >
        <strong>Important planning note</strong>

        <div>
          This calculator provides estimates based on
          your inputs. Actual tuition fees, living costs,
          scholarship benefits and exchange rates may
          vary. Monthly expenses and allowances are
          calculated over 12 months. Enter only funding
          you reasonably expect to receive and avoid
          counting the same benefit twice.
        </div>

        <div style={{ marginTop: '6px' }}>
          The personalized budget assessment compares
          tuition fees only, not your total cost of
          studying abroad. Verify all financial
          information with the official university
          or scholarship provider before applying.
        </div>
      </div>
    </section>
  )
}

export default FundingCalculator