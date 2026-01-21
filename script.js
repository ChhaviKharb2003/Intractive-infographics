// ===== GLOBAL VARIABLES =====
let temperatureChart = null;
const tooltip = document.getElementById('tooltip');

// ===== DATA SETS =====
const temperatureData = {
    decade: {
        labels: ['2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'],
        data: [0.74, 0.90, 0.99, 0.92, 0.85, 0.98, 1.02, 0.85, 0.89, 1.15]
    },
    century: {
        labels: ['1924', '1934', '1944', '1954', '1964', '1974', '1984', '1994', '2004', '2014', '2023'],
        data: [-0.27, -0.16, 0.20, -0.13, -0.20, -0.07, 0.16, 0.31, 0.54, 0.74, 1.15]
    },
    all: {
        labels: ['1880', '1900', '1920', '1940', '1960', '1980', '2000', '2020', '2023'],
        data: [-0.16, -0.08, -0.27, 0.12, -0.03, 0.26, 0.42, 1.02, 1.15]
    }
};

const emissionsData = [
    { region: 'China', value: 10.17, percentage: 27.6, population: '1.4B', perCapita: 7.4 },
    { region: 'United States', value: 5.28, percentage: 14.3, population: '331M', perCapita: 15.5 },
    { region: 'India', value: 2.65, percentage: 7.2, population: '1.4B', perCapita: 1.9 },
    { region: 'Russia', value: 1.68, percentage: 4.6, population: '144M', perCapita: 11.5 },
    { region: 'Japan', value: 1.15, percentage: 3.1, population: '126M', perCapita: 9.0 },
    { region: 'Europe', value: 3.5, percentage: 9.5, population: '748M', perCapita: 6.9 },
    { region: 'Rest of World', value: 12.37, percentage: 33.7, population: '4.2B', perCapita: 2.9 }
];

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initializeCounters();
    initializeTemperatureChart('decade');
    initializeEmissionsChart();
    initializeImpactSlider();
    initializeTooltips();
    initializeScrollAnimations();
    initializeSmoothScroll();
});

// ===== COUNTER ANIMATION =====
function initializeCounters() {
    const statCards = document.querySelectorAll('.stat-card');
    
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumber = entry.target.querySelector('.stat-number');
                const target = parseFloat(statNumber.getAttribute('data-target'));
                animateCounter(statNumber, target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    statCards.forEach(card => observer.observe(card));
}

function animateCounter(element, target) {
    const duration = 2000;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toFixed(1);
            clearInterval(timer);
        } else {
            element.textContent = current.toFixed(1);
        }
    }, 16);
}

// ===== TEMPERATURE CHART =====
function initializeTemperatureChart(period) {
    const canvas = document.getElementById('temperatureChart');
    const ctx = canvas.getContext('2d');
    const data = temperatureData[period];
    
    // Clear previous chart
    if (temperatureChart) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const padding = 50;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const dataPoints = data.data.length;
    const maxValue = Math.max(...data.data);
    const minValue = Math.min(...data.data);
    const valueRange = maxValue - minValue;

    // Draw grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
        
        // Y-axis labels
        const value = (maxValue - (valueRange / 5) * i).toFixed(2);
        ctx.fillStyle = '#6b7280';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value + '°C', padding - 10, y + 4);
    }

    // Draw line chart
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.beginPath();

    const points = [];
    data.data.forEach((value, index) => {
        const x = padding + (chartWidth / (dataPoints - 1)) * index;
        const y = padding + chartHeight - ((value - minValue) / valueRange) * chartHeight;
        points.push({ x, y, value, label: data.labels[index] });
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // Draw gradient fill
    ctx.lineTo(points[points.length - 1].x, canvas.height - padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.closePath();
    
    const gradient = ctx.createLinearGradient(0, padding, 0, canvas.height - padding);
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.3)');
    gradient.addColorStop(1, 'rgba(37, 99, 235, 0.05)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw data points
    points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#2563eb';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Draw X-axis labels
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    data.labels.forEach((label, index) => {
        const x = padding + (chartWidth / (dataPoints - 1)) * index;
        ctx.fillText(label, x, canvas.height - padding + 20);
    });

    // Add interactivity
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        let hoveredPoint = null;
        points.forEach(point => {
            const distance = Math.sqrt(
                Math.pow(mouseX - point.x, 2) + Math.pow(mouseY - point.y, 2)
            );
            if (distance < 10) {
                hoveredPoint = point;
            }
        });

        if (hoveredPoint) {
            showTooltip(e, `${hoveredPoint.label}: ${hoveredPoint.value.toFixed(2)}°C`);
        } else {
            hideTooltip();
        }
    });

    canvas.addEventListener('mouseleave', hideTooltip);

    temperatureChart = { canvas, points };
}

// Chart control buttons
document.querySelectorAll('.btn-control').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-control').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        const period = e.target.getAttribute('data-period');
        initializeTemperatureChart(period);
    });
});

// ===== EMISSIONS CHART =====
function initializeEmissionsChart() {
    const chartContainer = document.getElementById('emissionsChart');
    const detailsContainer = document.getElementById('emissionsDetails');

    emissionsData.forEach((item, index) => {
        const barItem = document.createElement('div');
        barItem.className = 'bar-item';
        
        const barLabel = document.createElement('div');
        barLabel.className = 'bar-label';
        barLabel.innerHTML = `
            <span>${item.region}</span>
            <span>${item.value} Gt</span>
        `;

        const barBackground = document.createElement('div');
        barBackground.className = 'bar-background';

        const barFill = document.createElement('div');
        barFill.className = 'bar-fill';
        barFill.textContent = `${item.percentage}%`;
        
        barBackground.appendChild(barFill);
        barItem.appendChild(barLabel);
        barItem.appendChild(barBackground);
        chartContainer.appendChild(barItem);

        // Animate bars on load
        setTimeout(() => {
            barFill.style.width = `${item.percentage * 3}%`;
        }, index * 100);

        // Click handler
        barItem.addEventListener('click', () => {
            detailsContainer.innerHTML = `
                <h3>${item.region}</h3>
                <div class="detail-stat">
                    <strong>Total Emissions:</strong> ${item.value} Gt CO2
                </div>
                <div class="detail-stat">
                    <strong>Global Share:</strong> ${item.percentage}%
                </div>
                <div class="detail-stat">
                    <strong>Population:</strong> ${item.population}
                </div>
                <div class="detail-stat">
                    <strong>Per Capita:</strong> ${item.perCapita} tons/person
                </div>
                <p style="margin-top: 1.5rem; opacity: 0.9;">
                    ${getEmissionDescription(item.region)}
                </p>
            `;
        });
    });
}

function getEmissionDescription(region) {
    const descriptions = {
        'China': 'China is the world\'s largest emitter, driven by industrial production and coal dependency.',
        'United States': 'The US has high per capita emissions due to energy-intensive lifestyle and transport.',
        'India': 'India\'s emissions are growing but per capita emissions remain low compared to developed nations.',
        'Russia': 'Russia\'s emissions come primarily from oil, gas, and heavy industry sectors.',
        'Japan': 'Japan relies on imported fossil fuels for its advanced industrial economy.',
        'Europe': 'Europe has been reducing emissions through renewable energy and efficiency measures.',
        'Rest of World': 'Includes developing nations with varying levels of industrialization and emissions.'
    };
    return descriptions[region] || '';
}

// ===== IMPACT SLIDER =====
function initializeImpactSlider() {
    const slider = document.getElementById('tempSlider');
    const tempValue = document.getElementById('tempValue');
    const seaLevel = document.getElementById('seaLevel');
    const extremeWeather = document.getElementById('extremeWeather');
    const agriculture = document.getElementById('agriculture');
    const population = document.getElementById('population');

    slider.addEventListener('input', (e) => {
        const temp = parseFloat(e.target.value);
        tempValue.textContent = temp.toFixed(1);
        updateImpactValues(temp);
    });

    function updateImpactValues(temp) {
        // Calculate impacts based on temperature
        const seaLevelRise = (temp * 0.3).toFixed(1);
        const weatherIncrease = Math.round(temp * 30);
        const cropYieldChange = -Math.round(temp * 8);
        const affectedPopulation = Math.round(temp * 130);

        seaLevel.textContent = `${seaLevelRise}m`;
        extremeWeather.textContent = `+${weatherIncrease}%`;
        agriculture.textContent = `${cropYieldChange}%`;
        population.textContent = `${affectedPopulation}M`;

        // Update colors based on severity
        const severity = temp > 2.5 ? 'critical' : temp > 1.5 ? 'warning' : 'moderate';
        updateImpactColors(severity);
    }

    function updateImpactColors(severity) {
        const impactValues = document.querySelectorAll('.impact-value');
        const colors = {
            moderate: '#f59e0b',
            warning: '#ef4444',
            critical: '#dc2626'
        };
        impactValues.forEach(el => {
            el.style.color = colors[severity];
        });
    }

    // Initialize with default value
    updateImpactValues(2.0);
}

// ===== TOOLTIPS =====
function initializeTooltips() {
    document.querySelectorAll('[data-tooltip]').forEach(element => {
        element.addEventListener('mouseenter', (e) => {
            const tooltipText = element.getAttribute('data-tooltip');
            showTooltip(e, tooltipText);
        });

        element.addEventListener('mousemove', (e) => {
            updateTooltipPosition(e);
        });

        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(event, text) {
    tooltip.textContent = text;
    tooltip.classList.add('show');
    updateTooltipPosition(event);
}

function updateTooltipPosition(event) {
    const x = event.clientX + 15;
    const y = event.clientY + 15;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
}

function hideTooltip() {
    tooltip.classList.remove('show');
}

// ===== SCROLL ANIMATIONS =====
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-on-scroll');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements
    const elementsToAnimate = document.querySelectorAll(
        '.stat-card, .impact-card, .source-card, .timeline-item, .bar-item'
    );
    elementsToAnimate.forEach(el => observer.observe(el));
}

// ===== SMOOTH SCROLL =====
function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===== TIMELINE INTERACTIONS =====
document.querySelectorAll('.timeline-item').forEach(item => {
    item.addEventListener('click', () => {
        const year = item.getAttribute('data-year');
        const tooltip = item.getAttribute('data-tooltip');
        alert(`${year}: ${tooltip}`);
    });
});

// ===== SCROLL INDICATOR =====
const scrollIndicator = document.querySelector('.scroll-indicator');
if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
        document.querySelector('.stats-section').scrollIntoView({
            behavior: 'smooth'
        });
    });
}

// ===== RESPONSIVE CHART RESIZE =====
window.addEventListener('resize', () => {
    if (temperatureChart) {
        const activeButton = document.querySelector('.btn-control.active');
        const period = activeButton ? activeButton.getAttribute('data-period') : 'decade';
        initializeTemperatureChart(period);
    }
});

// ===== UTILITY FUNCTIONS =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== PERFORMANCE OPTIMIZATION =====
// Lazy load images if added
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                imageObserver.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

console.log('🌍 Interactive Climate Infographic Loaded Successfully!');
