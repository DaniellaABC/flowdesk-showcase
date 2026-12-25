// Optional, invented data. Generated with the same XLSX writer as a real export.
function demoRows(kind){
 const cols=['Project','Team','Hours','Rate'];
 const data=[
  ['Week1',cols,[['P01','Design',4,30],['P02','Research',3,40]]],
  ['Week2',cols,[['P03','Design',2,30],['P04','Research',5,40]]]
 ];
 if(kind==='review'){
  data[1][2].push(['P04','Research',5,40],['P05','Support',1,30]);
 }
 if(kind==='lookup'||kind==='review')data.push(['Directory',['Team','Room'],[['Design','A1'],['Research','D3']]]);
 return data
}
function demoFiles(kind){
 return demoRows(kind).map(([name,cols,rows])=>new File([toXlsx([{name,cols,rows}])],name+'.xlsx'))
}
