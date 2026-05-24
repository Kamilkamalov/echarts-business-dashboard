const chartDom = document.getElementById('chart');
const myChart = echarts.init(chartDom);

const periods = [...new Set(data.map(item => item.period))];

function getValues(name) {
  return periods.map(period => {
    const item = data.find(d => d.period === period && d.name === name);
    return item ? item.value : 0;
  });
}

const seriesNames = {
  inCp: 'В программе ЦП',
  inIt: 'В программе ИТ',
  outCp: 'Вне программ ЦП',
  outIt: 'Вне программ ИТ'
};

const values = {
  inCp: getValues(seriesNames.inCp),
  inIt: getValues(seriesNames.inIt),
  outCp: getValues(seriesNames.outCp),
  outIt: getValues(seriesNames.outIt)
};

let selected = {
  [seriesNames.inCp]: true,
  [seriesNames.inIt]: true,
  [seriesNames.outCp]: true,
  [seriesNames.outIt]: true
};

function isSelected(name) {
  return selected[name] !== false;
}

function getProgramTotal(index) {
  let sum = 0;
  if (isSelected(seriesNames.inCp)) sum += values.inCp[index];
  if (isSelected(seriesNames.inIt)) sum += values.inIt[index];
  return sum;
}

function getOutsideTotal(index) {
  let sum = 0;
  if (isSelected(seriesNames.outCp)) sum += values.outCp[index];
  if (isSelected(seriesNames.outIt)) sum += values.outIt[index];
  return sum;
}

function isTopProgramSeries(name) {
  if (name === seriesNames.inIt && isSelected(seriesNames.inIt)) return true;
  if (
    name === seriesNames.inCp &&
    isSelected(seriesNames.inCp) &&
    !isSelected(seriesNames.inIt)
  ) {
    return true;
  }

  return false;
}

function isTopOutsideSeries(name) {
  if (name === seriesNames.outIt && isSelected(seriesNames.outIt)) return true;
  if (
    name === seriesNames.outCp &&
    isSelected(seriesNames.outCp) &&
    !isSelected(seriesNames.outIt)
  ) {
    return true;
  }

  return false;
}

function makeTotalLabel(group, name) {
  return {
    show: true,
    position: 'top',
    distance: 6,
    color: '#002033',
    fontSize: 16,
    fontWeight: 700,
    formatter(params) {
      if (group === 'program') {
        if (!isTopProgramSeries(name)) return '';

        const total = getProgramTotal(params.dataIndex);
        return total ? total : '';
      }

      if (group === 'outside') {
        if (!isTopOutsideSeries(name)) return '';

        const total = getOutsideTotal(params.dataIndex);
        return total ? total : '';
      }

      return '';
    }
  };
}

function makeOption() {
  return {
    title: {
      text: 'Проекты в программах и вне программ',
      subtext: 'Сумма и процентное соотношение проектов, находящихся в программах и вне программ',
      left: 30,
      top: 25,
      textStyle: {
        fontSize: 20,
        fontWeight: 700,
        color: '#002033'
      },
      subtextStyle: {
        fontSize: 16,
        color: '#667985'
      }
    },

    grid: {
      left: 75,
      right: 60,
      top: 210,
      bottom: 135
    },

    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
        shadowStyle: {
          color: 'rgba(0, 0, 0, 0.04)'
        }
      },
      backgroundColor: '#ffffff',
      borderColor: '#E5E5E5',
      borderWidth: 1,
      padding: 16,
      textStyle: {
        color: '#002033',
        fontSize: 14
      },
      extraCssText: 'box-shadow: 0 8px 20px rgba(0,0,0,0.18); border-radius: 6px;',
      formatter(params) {
        const activeParams = params.filter(item => isSelected(item.seriesName));
        const period = params[0].axisValue;

        const inProgram = activeParams.filter(
          item =>
            item.seriesName === seriesNames.inCp ||
            item.seriesName === seriesNames.inIt
        );

        const outProgram = activeParams.filter(
          item =>
            item.seriesName === seriesNames.outCp ||
            item.seriesName === seriesNames.outIt
        );

        const inSum = inProgram.reduce((sum, item) => sum + item.value, 0);
        const outSum = outProgram.reduce((sum, item) => sum + item.value, 0);
        const total = inSum + outSum;

        const inPercent = total ? Math.round((inSum / total) * 100) : 0;
        const outPercent = total ? 100 - inPercent : 0;

        function row(item) {
          const label = item.seriesName
            .replace('В программе ', 'Проекты ')
            .replace('Вне программ ', 'Проекты ');

          return `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:28px; margin-top:10px;">
              <div>
                <span style="
                  display:inline-block;
                  width:10px;
                  height:10px;
                  border-radius:50%;
                  background:${item.color};
                  margin-right:8px;
                "></span>
                ${label}
              </div>
              <b>${item.value} шт.</b>
            </div>
          `;
        }

        return `
          <div style="min-width:230px;">
            <div style="font-weight:700; margin-bottom:14px;">${period} 2022</div>

            ${inProgram.length ? `
              <div style="font-weight:700; margin-bottom:8px;">
                В программе
                <span style="float:right;">${inPercent}% | ${inSum} шт.</span>
              </div>
              ${inProgram.map(row).join('')}
            ` : ''}

            ${outProgram.length ? `
              <div style="font-weight:700; margin-top:18px; margin-bottom:8px;">
                Вне программ
                <span style="float:right;">${outPercent}% | ${outSum} шт.</span>
              </div>
              ${outProgram.map(row).join('')}
            ` : ''}
          </div>
        `;
      }
    },

    legend: {
      bottom: 35,
      icon: 'circle',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 20,
      selected,
      textStyle: {
        color: '#667985',
        fontSize: 15
      }
    },

    xAxis: {
      type: 'category',
      data: periods,
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: {
        color: '#667985',
        fontSize: 16
      },
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#D9E2E8'
        }
      }
    },

    yAxis: {
      type: 'value',
      max: 1500,
      interval: 300,
      axisTick: { show: false },
      axisLine: {
        show: true,
        lineStyle: {
          color: '#C8D6DF'
        }
      },
      axisLabel: {
        color: '#667985',
        fontSize: 16
      },
      splitLine: { show: false }
    },

    series: [
      {
        name: seriesNames.inCp,
        type: 'bar',
        stack: 'program',
        barWidth: 36,
        data: values.inCp,
        itemStyle: {
          color: '#56B9F2'
        },
        label: makeTotalLabel('program', seriesNames.inCp)
      },
      {
        name: seriesNames.inIt,
        type: 'bar',
        stack: 'program',
        data: values.inIt,
        itemStyle: {
          color: '#0078D2',
          borderRadius: [4, 4, 0, 0]
        },
        label: makeTotalLabel('program', seriesNames.inIt)
      },
      {
        name: seriesNames.outCp,
        type: 'bar',
        stack: 'outside',
        barWidth: 36,
        data: values.outCp,
        itemStyle: {
          color: '#22C38E'
        },
        label: makeTotalLabel('outside', seriesNames.outCp)
      },
      {
        name: seriesNames.outIt,
        type: 'bar',
        stack: 'outside',
        data: values.outIt,
        itemStyle: {
          color: '#007A53',
          borderRadius: [4, 4, 0, 0]
        },
        label: makeTotalLabel('outside', seriesNames.outIt)
      }
    ]
  };
}

myChart.setOption(makeOption());

myChart.on('legendselectchanged', event => {
  selected = event.selected;
  myChart.setOption(makeOption(), true);
});

window.addEventListener('resize', () => {
  myChart.resize();
});

myChart.resize();